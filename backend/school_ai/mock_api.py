import json
from copy import deepcopy
from datetime import date
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "mock_data.json"

_store = None
_escalation_requests = []


def _load_store():
    global _store
    if _store is None:
        with open(DATA_PATH, encoding="utf-8") as handle:
            _store = json.load(handle)
    return _store


def get_user(user_id):
    for user in _load_store()["users"]:
        if user["id"] == user_id:
            return deepcopy(user)
    return None


def find_student_by_name(name_part):
    """Find a student by a partial name match (case-insensitive)."""
    for user in _load_store()["users"]:
        if user.get("role") == "student" and name_part.lower() in user["name"].lower():
            return user["id"]
    return None


def validate_user_role(user_id, claimed_role):
    user = get_user(user_id)
    if not user:
        return False, None
    return user["role"] == claimed_role, user


def get_student_attendance(student_id):
    records = [row for row in _load_store()["attendance"] if row["student_id"] == student_id]
    if not records:
        return {"percentage": 0.0, "recent": [], "student_name": "Student", "status": "low"}

    present = sum(1 for row in records if row["status"] == "present")
    percentage = round((present / len(records)) * 100, 1)
    recent = sorted(records, key=lambda row: row["date"], reverse=True)[:7]
    student = get_user(student_id) or {"name": "Student"}
    return {
        "percentage": percentage,
        "recent": recent,
        "student_name": student["name"],
        "status": "good" if percentage >= 75 else "low",
        "total_days": len(records),
        "present_days": present,
    }


def get_child_for_parent(parent_id):
    user = get_user(parent_id)
    if not user or user["role"] != "parent":
        return None
    child_id = user.get("child_id")
    return get_user(child_id) if child_id else None


def get_school_summary():
    return deepcopy(_load_store()["school_summary"])


def mark_attendance(student_id, status, marked_by):
    teacher = get_user(marked_by)
    if not teacher or teacher["role"] != "teacher":
        return {"success": False, "reason": "unauthorized"}

    roster = _load_store().get("class_roster", {}).get(str(teacher["class_id"]), [])
    if student_id not in roster:
        return {"success": False, "reason": "not_in_class"}

    student = get_user(student_id)
    if not student:
        return {"success": False, "reason": "student_not_found"}

    today = date.today().isoformat()
    records = _load_store()["attendance"]
    for row in records:
        if row["student_id"] == student_id and row["date"] == today:
            row["status"] = status
            return {"success": True, "student_name": student["name"], "status": status, "date": today}

    records.append({"student_id": student_id, "date": today, "status": status})
    return {"success": True, "student_name": student["name"], "status": status, "date": today}


def get_timetable(class_id):
    """Return the timetable for a given class."""
    timetable = _load_store().get("timetable", {})
    return deepcopy(timetable.get(str(class_id), []))


def get_notices():
    """Return all school notices sorted by date."""
    notices = _load_store().get("notices", [])
    return deepcopy(sorted(notices, key=lambda n: n["date"], reverse=True))


def get_fee_status(student_id):
    """Return fee status for a student."""
    fees = _load_store().get("fees", {})
    return deepcopy(fees.get(str(student_id)))


def get_exam_schedule(class_id):
    """Return upcoming exams for a given class."""
    today = date.today().isoformat()
    exams = [e for e in _load_store().get("exams", []) if e["class_id"] == class_id and e["date"] >= today]
    return deepcopy(sorted(exams, key=lambda e: e["date"]))


def submit_escalation(user_id, escalation_type):
    user = get_user(user_id)
    if not user:
        return {"success": False, "reason": "user_not_found"}

    if escalation_type == "teacher":
        if user["role"] == "parent":
            child = get_child_for_parent(user_id)
            teacher_id = child.get("teacher_id") if child else 3
        elif user["role"] == "student":
            teacher_id = user.get("teacher_id", 3)
        else:
            return {"success": False, "reason": "invalid_role"}

        teacher = get_user(teacher_id) or {"name": "Assigned Teacher"}
        ticket = {
            "id": len(_escalation_requests) + 1,
            "type": "teacher",
            "requester_id": user_id,
            "requester_name": user["name"],
            "target_name": teacher["name"],
            "status": "submitted",
        }
        _escalation_requests.append(ticket)
        return {"success": True, "ticket": ticket}

    if escalation_type == "management":
        ticket = {
            "id": len(_escalation_requests) + 1,
            "type": "management",
            "requester_id": user_id,
            "requester_name": user["name"],
            "target_name": "School Management",
            "status": "submitted",
        }
        _escalation_requests.append(ticket)
        return {"success": True, "ticket": ticket}

    return {"success": False, "reason": "unknown_type"}


def get_escalation_requests():
    return deepcopy(_escalation_requests)


def reset_store():
    global _store, _escalation_requests
    _store = None
    _escalation_requests = []
