import re

from school_ai.i18n import detect_language, translate
from school_ai.mock_api import (
    find_student_by_name,
    get_child_for_parent,
    get_exam_schedule,
    get_fee_status,
    get_notices,
    get_school_summary,
    get_student_attendance,
    get_timetable,
    get_user,
    mark_attendance,
    submit_escalation,
)
from school_ai.personas import apply_persona, greeting
from school_ai.security import authorize_request, has_permission, sanitize_prompt
from school_ai.session_store import (
    append_message,
    clear_pending_action,
    ensure_session,
    get_context,
    get_pending_action,
    set_context,
    set_pending_action,
)

YES_WORDS = {"yes", "yeah", "yep", "sure", "ok", "okay", "confirm", "please", "haan", "ha", "ji", "हाँ", "हां"}
NO_WORDS = {"no", "nope", "cancel", "stop", "nahin", "nahi", "नहीं", "नाही"}

GREETING_WORDS = {
    "hello", "hi", "hey", "namaste", "namaskar", "salaam", "sat", "vanakkam",
    "नमस्ते", "नमस्कार", "हेलो",
}


# ─── Intent helpers ────────────────────────────────────────────────────────────

def _is_yes(message):
    tokens = set(re.findall(r"\w+", message.lower()))
    return bool(tokens & YES_WORDS) or message.strip().lower() in YES_WORDS


def _is_no(message):
    tokens = set(re.findall(r"\w+", message.lower()))
    return bool(tokens & NO_WORDS) or message.strip().lower() in NO_WORDS


def _format_recent(recent, language):
    parts = []
    for row in recent:
        status_key = "status_present" if row["status"] == "present" else "status_absent"
        status = translate(status_key, language)
        parts.append(f"{row['date']}: {status}")
    return "; ".join(parts)


def _attendance_intent(message):
    text = message.lower()
    keywords = [
        "attendance", "upasthiti", "hazri", "hajri", "hajari", "hajaru",
        "uposthiti", "varuvai", "iruppu", "present", "absent",
    ]
    return any(word in text for word in keywords)


def _recent_followup(message):
    text = message.lower()
    return any(word in text for word in ["recent", "last", "past", "days", "halki", "haal", "follow"])


def _escalation_teacher_intent(message):
    text = message.lower()
    dissatisfied = any(word in text for word in ["not satisfied", "unhappy", "dissatisfied", "talk", "speak", "connect"])
    teacher = "teacher" in text or "adhyapak" in text or "शिक्षक" in text
    return dissatisfied and teacher or ("talk" in text and "teacher" in text) or ("child" in text and "teacher" in text)


def _escalation_management_intent(message):
    text = message.lower()
    return any(word in text for word in ["management", "principal", "office", "administration"])


def _mark_intent(message):
    text = message.lower()
    return "mark" in text and ("absent" in text or "present" in text)


def _greeting_intent(message):
    tokens = set(re.findall(r"\w+", message.lower()))
    return bool(tokens & GREETING_WORDS) and len(message.strip().split()) <= 4


def _help_intent(message):
    text = message.lower()
    return any(phrase in text for phrase in [
        "what can you", "help me", "what do you", "capabilities", "features",
        "kya kar", "kya karte", "क्या कर", "क्या जान",
    ])


def _timetable_intent(message):
    text = message.lower()
    return any(word in text for word in [
        "timetable", "schedule", "period", "class today", "today's class",
        "समय-सारणी", "टाइमटेबल", "शेड्यूल",
    ])


def _notice_intent(message):
    text = message.lower()
    return any(word in text for word in [
        "notice", "announcement", "news", "update", "circular",
        "सूचना", "घोषणा", "अपडेट",
    ])


def _fee_intent(message):
    text = message.lower()
    return any(word in text for word in [
        "fee", "fees", "payment", "paid", "due", "balance", "pending",
        "फीस", "भुगतान", "बकाया",
    ])


def _exam_intent(message):
    text = message.lower()
    return any(word in text for word in [
        "exam", "test", "quiz", "assessment", "examination", "unit test", "half yearly",
        "परीक्षा", "टेस्ट",
    ])


def _extract_student_name(message):
    match = re.search(r"mark\s+([a-zA-Z]+)", message, re.IGNORECASE)
    if match:
        name_part = match.group(1)
        student_id = find_student_by_name(name_part)
        if student_id:
            return student_id
    return 1


def _extract_status(message):
    return "absent" if "absent" in message.lower() else "present"


def _format_timetable(schedule):
    lines = []
    for period in schedule:
        if period["subject"] == "Break":
            lines.append(f"  ☕ {period['time']} — {period['subject']}")
        else:
            lines.append(f"  {period['period']}. {period['time']} — {period['subject']}")
    return "\n".join(lines)


def _format_notices(notices, count=3):
    lines = []
    for notice in notices[:count]:
        priority_icon = {"high": "🔴", "medium": "🟡", "low": "🟢"}.get(notice.get("priority", "low"), "📌")
        lines.append(f"  {priority_icon} {notice['title']} ({notice['date']})\n     {notice['content']}")
    return "\n\n".join(lines)


def _format_exams(exams):
    lines = []
    for exam in exams:
        subjects = ", ".join(exam["subjects"])
        lines.append(f"  📌 {exam['name']} — {exam['date']}\n     Subjects: {subjects}")
    return "\n\n".join(lines)


# ─── Main request processor ────────────────────────────────────────────────────

def process_request(payload):
    session_id = ensure_session(payload.get("session_id"))
    raw_message = payload.get("message", "")
    preferred_language = payload.get("language")
    claimed_role = payload.get("role", "student")
    user_id = payload.get("user_id")

    message, block_reason = sanitize_prompt(raw_message)
    language = detect_language(raw_message, preferred_language)

    if block_reason == "blocked":
        reply = translate("blocked", language)
        append_message(session_id, "user", raw_message)
        append_message(session_id, "ai", reply)
        return {
            "reply": reply,
            "action": "blocked",
            "language": language,
            "session_id": session_id,
            "persona": claimed_role,
        }

    authorized, user, auth_error = authorize_request(user_id, claimed_role)
    if not authorized:
        reply = translate("role_mismatch", language)
        append_message(session_id, "user", raw_message)
        append_message(session_id, "ai", reply)
        return {
            "reply": reply,
            "action": "denied",
            "language": language,
            "session_id": session_id,
            "persona": claimed_role,
        }

    role = user["role"]
    append_message(session_id, "user", raw_message)

    # ── Pending action confirmation ────────────────────────────────────────────
    pending = get_pending_action(session_id)
    if pending and _is_yes(message):
        clear_pending_action(session_id)
        result = submit_escalation(user_id, pending)
        if result["success"]:
            ticket = result["ticket"]
            reply = translate(
                "escalate_confirmed",
                language,
                target=ticket["target_name"],
                ticket_id=ticket["id"],
            )
            append_message(session_id, "ai", reply)
            return {
                "reply": apply_persona(role, language, reply),
                "action": f"escalate_{pending}_confirmed",
                "language": language,
                "session_id": session_id,
                "persona": role,
                "ticket": ticket,
            }
        reply = translate("denied", language)
        append_message(session_id, "ai", reply)
        return {"reply": reply, "action": "denied", "language": language, "session_id": session_id, "persona": role}

    if pending and _is_no(message):
        clear_pending_action(session_id)
        reply = translate("confirm_cancelled", language)
        append_message(session_id, "ai", reply)
        return {"reply": apply_persona(role, language, reply), "action": "cancelled", "language": language, "session_id": session_id, "persona": role}

    # ── Recent attendance follow-up ────────────────────────────────────────────
    if _recent_followup(message) and get_context(session_id).get("last_student_id"):
        student_id = get_context(session_id)["last_student_id"]
        record = get_student_attendance(student_id)
        summary = _format_recent(record["recent"], language)
        reply = translate("attendance_recent", language, name=record["student_name"], summary=summary)
        append_message(session_id, "ai", reply)
        return {
            "reply": apply_persona(role, language, reply),
            "action": "attendance_recent",
            "language": language,
            "session_id": session_id,
            "persona": role,
            "data": {
                "type": "attendance",
                "student_name": record["student_name"],
                "percentage": record["percentage"],
                "recent": record["recent"],
                "status": record.get("status", "good"),
                "total_days": record.get("total_days", 0),
                "present_days": record.get("present_days", 0),
            },
        }

    # ── Greeting ───────────────────────────────────────────────────────────────
    if _greeting_intent(message) or not raw_message.strip():
        reply = greeting(role, language)
        append_message(session_id, "ai", reply)
        return {"reply": reply, "action": "greeting", "language": language, "session_id": session_id, "persona": role}

    # ── Help / capabilities ────────────────────────────────────────────────────
    if _help_intent(message):
        key = f"help_{role}" if role in ("student", "parent", "teacher", "principal") else "help_student"
        reply = translate(key, language)
        append_message(session_id, "ai", reply)
        return {"reply": apply_persona(role, language, reply), "action": "help", "language": language, "session_id": session_id, "persona": role}

    # ── Attendance ─────────────────────────────────────────────────────────────
    if _attendance_intent(message):
        if role == "principal":
            if not has_permission(role, "view_school_analytics"):
                reply = translate("denied", language)
            else:
                summary = get_school_summary()
                reply = translate(
                    "school_analytics",
                    language,
                    overall=summary["overall_attendance"],
                    present=summary["present_today"],
                    total=summary["total_students"],
                    classes=", ".join(summary["low_attendance_classes"]),
                )
                append_message(session_id, "ai", reply)
                return {
                    "reply": apply_persona(role, language, reply),
                    "action": "school_analytics",
                    "language": language,
                    "session_id": session_id,
                    "persona": role,
                    "data": {
                        "type": "analytics",
                        "overall": summary["overall_attendance"],
                        "present_today": summary["present_today"],
                        "total_students": summary["total_students"],
                        "low_attendance_classes": summary["low_attendance_classes"],
                        "class_stats": summary.get("class_stats", []),
                    },
                }
            append_message(session_id, "ai", reply)
            return {"reply": apply_persona(role, language, reply), "action": "school_analytics", "language": language, "session_id": session_id, "persona": role}

        if role == "parent":
            if not has_permission(role, "view_child_attendance"):
                reply = translate("denied", language)
            else:
                child = get_child_for_parent(user_id)
                record = get_student_attendance(child["id"])
                set_context(session_id, "last_student_id", child["id"])
                reply = translate(
                    "attendance_child",
                    language,
                    name=record["student_name"],
                    percentage=record["percentage"],
                )
                append_message(session_id, "ai", reply)
                return {
                    "reply": apply_persona(role, language, reply),
                    "action": "attendance_lookup",
                    "language": language,
                    "session_id": session_id,
                    "persona": role,
                    "data": {
                        "type": "attendance",
                        "student_name": record["student_name"],
                        "percentage": record["percentage"],
                        "recent": record["recent"],
                        "status": record.get("status", "good"),
                        "total_days": record.get("total_days", 0),
                        "present_days": record.get("present_days", 0),
                    },
                }
            append_message(session_id, "ai", reply)
            return {"reply": apply_persona(role, language, reply), "action": "attendance_lookup", "language": language, "session_id": session_id, "persona": role}

        if role == "student":
            if not has_permission(role, "view_own_attendance"):
                reply = translate("denied", language)
            else:
                record = get_student_attendance(user_id)
                set_context(session_id, "last_student_id", user_id)
                reply = translate("attendance_own", language, percentage=record["percentage"])
                append_message(session_id, "ai", reply)
                return {
                    "reply": apply_persona(role, language, reply),
                    "action": "attendance_lookup",
                    "language": language,
                    "session_id": session_id,
                    "persona": role,
                    "data": {
                        "type": "attendance",
                        "student_name": record["student_name"],
                        "percentage": record["percentage"],
                        "recent": record["recent"],
                        "status": record.get("status", "good"),
                        "total_days": record.get("total_days", 0),
                        "present_days": record.get("present_days", 0),
                    },
                }
            append_message(session_id, "ai", reply)
            return {"reply": apply_persona(role, language, reply), "action": "attendance_lookup", "language": language, "session_id": session_id, "persona": role}

        reply = translate("denied", language)
        append_message(session_id, "ai", reply)
        return {"reply": reply, "action": "denied", "language": language, "session_id": session_id, "persona": role}

    # ── Mark attendance (teacher) ──────────────────────────────────────────────
    if _mark_intent(message) and role == "teacher":
        if not has_permission(role, "mark_attendance"):
            reply = translate("denied", language)
        else:
            student_id = _extract_student_name(message)
            status = _extract_status(message)
            result = mark_attendance(student_id, status, user_id)
            if result["success"]:
                status_label = translate(f"status_{status}", language)
                reply = translate("mark_success", language, name=result["student_name"], status=status_label)
            else:
                reply = translate("denied", language)
        append_message(session_id, "ai", reply)
        return {"reply": apply_persona(role, language, reply), "action": "mark_attendance", "language": language, "session_id": session_id, "persona": role}

    # ── Escalation: teacher ────────────────────────────────────────────────────
    if _escalation_teacher_intent(message):
        if not has_permission(role, "escalate"):
            reply = translate("denied", language)
        else:
            set_pending_action(session_id, "teacher")
            reply = translate("escalate_teacher_offer", language)
        append_message(session_id, "ai", reply)
        return {"reply": apply_persona(role, language, reply), "action": "escalate_teacher", "language": language, "session_id": session_id, "persona": role, "awaiting_confirmation": True}

    # ── Escalation: management ─────────────────────────────────────────────────
    if _escalation_management_intent(message):
        if not has_permission(role, "escalate"):
            reply = translate("denied", language)
        else:
            set_pending_action(session_id, "management")
            reply = translate("escalate_management_offer", language)
        append_message(session_id, "ai", reply)
        return {"reply": apply_persona(role, language, reply), "action": "escalate_management", "language": language, "session_id": session_id, "persona": role, "awaiting_confirmation": True}

    # ── Timetable ──────────────────────────────────────────────────────────────
    if _timetable_intent(message) and has_permission(role, "view_timetable"):
        class_id = user.get("class_id")
        if not class_id and role == "parent":
            child = get_child_for_parent(user_id)
            class_id = child.get("class_id") if child else None
        if not class_id:
            class_id = 1
        schedule = get_timetable(class_id)
        class_name = f"Class {class_id}"
        if schedule:
            formatted = _format_timetable(schedule)
            reply = translate("timetable", language, class_name=class_name, schedule=formatted)
        else:
            reply = translate("clarify", language)
        append_message(session_id, "ai", reply)
        return {
            "reply": apply_persona(role, language, reply),
            "action": "timetable",
            "language": language,
            "session_id": session_id,
            "persona": role,
            "data": {"type": "timetable", "class_id": class_id, "schedule": schedule},
        }

    # ── Notices ────────────────────────────────────────────────────────────────
    if _notice_intent(message) and has_permission(role, "view_notices"):
        notices = get_notices()
        if notices:
            formatted = _format_notices(notices)
            reply = translate("notice_list", language, notices=formatted)
        else:
            reply = "No notices available at this time."
        append_message(session_id, "ai", reply)
        return {
            "reply": apply_persona(role, language, reply),
            "action": "notices",
            "language": language,
            "session_id": session_id,
            "persona": role,
            "data": {"type": "notices", "items": notices},
        }

    # ── Fees ───────────────────────────────────────────────────────────────────
    if _fee_intent(message) and has_permission(role, "view_fee_status"):
        target_id = user_id
        if role == "parent":
            child = get_child_for_parent(user_id)
            target_id = child["id"] if child else user_id
        fee = get_fee_status(target_id)
        if not fee:
            reply = translate("fee_not_found", language)
        elif fee["status"] == "paid":
            reply = translate("fee_paid", language, amount=fee["amount"], quarter=fee["quarter"], paid_on=fee["paid_on"])
        else:
            reply = translate("fee_unpaid", language, amount=fee["amount"], quarter=fee["quarter"], due_date=fee["due_date"])
        append_message(session_id, "ai", reply)
        return {
            "reply": apply_persona(role, language, reply),
            "action": "fee_status",
            "language": language,
            "session_id": session_id,
            "persona": role,
            "data": {"type": "fee", "fee": fee},
        }

    # ── Exams ──────────────────────────────────────────────────────────────────
    if _exam_intent(message) and has_permission(role, "view_exam_schedule"):
        class_id = user.get("class_id")
        if not class_id and role == "parent":
            child = get_child_for_parent(user_id)
            class_id = child.get("class_id") if child else None
        if not class_id:
            class_id = 1
        exams = get_exam_schedule(class_id)
        if exams:
            formatted = _format_exams(exams)
            reply = translate("exam_upcoming", language, exams=formatted)
        else:
            reply = translate("exam_none", language)
        append_message(session_id, "ai", reply)
        return {
            "reply": apply_persona(role, language, reply),
            "action": "exam_schedule",
            "language": language,
            "session_id": session_id,
            "persona": role,
            "data": {"type": "exams", "upcoming": exams},
        }

    # ── Default fallback ───────────────────────────────────────────────────────
    reply = translate("clarify", language)
    append_message(session_id, "ai", reply)
    return {"reply": apply_persona(role, language, reply), "action": "clarify", "language": language, "session_id": session_id, "persona": role}
