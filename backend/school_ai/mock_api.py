import json
# reload trigger postgres live sync enabled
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


def find_student(identifier):
    """Find a student by partial name, 6-digit login_id, or numeric user id."""
    if not identifier:
        return None
    ident_str = str(identifier).strip().lower()
    store = _load_store()
    
    # 1. Exact match on login_id (e.g. "101001", "102006") or numeric id
    for user in store["users"]:
        if user.get("role") == "student":
            if user.get("login_id", "").lower() == ident_str:
                return user["id"]
            if str(user.get("id", "")).lower() == ident_str:
                return user["id"]

    # 2. Case-insensitive substring match on student full name
    for user in store["users"]:
        if user.get("role") == "student":
            if ident_str in user.get("name", "").lower():
                return user["id"]
    return None


def find_student_by_name(name_part):
    """Find a student by name or ID (backwards compatible)."""
    return find_student(name_part)


def get_user_by_login_id(login_id):
    cleaned = (login_id or "").strip().upper()
    for user in _load_store()["users"]:
        if user.get("login_id", "").upper() == cleaned:
            return deepcopy(user)
    return None


def authenticate_user(login_id, expected_role=None, password=None):
    """
    Authenticate and validate login ID and password according to school rules:
    - Student: 6-digit student ID (e.g. 101001), password (default: student123)
    - Parent: 6-digit student ID + 'P' (e.g. 101001P), password (default: parent123)
    - Teacher: 5-digit teacher ID (e.g. 50001), password (default: teacher123)
    - Principal: 4-digit principal ID (e.g. 1001), password (default: admin123)
    Master demo password: 'school123'
    """
    import re
    cleaned_id = (login_id or "").strip().upper()
    cleaned_pw = (password or "").strip()

    if not cleaned_id:
        return False, None, "Login ID is required."

    detected_role = None
    if re.fullmatch(r"^\d{6}$", cleaned_id):
        detected_role = "student"
    elif re.fullmatch(r"^\d{6}P$", cleaned_id):
        detected_role = "parent"
    elif re.fullmatch(r"^\d{5}$", cleaned_id):
        detected_role = "teacher"
    elif re.fullmatch(r"^\d{4}$", cleaned_id):
        detected_role = "principal"
    else:
        return False, None, "Invalid ID format. Student: 6 digits, Parent: 6 digits + P, Teacher: 5 digits, Principal: 4 digits."

    if expected_role and expected_role.lower() != detected_role:
        return False, None, f"ID format does not match selected role ({expected_role.capitalize()})."

    user = get_user_by_login_id(cleaned_id)
    if not user:
        return False, None, f"No {detected_role} found with ID '{cleaned_id}'."

    # Validate password
    if not cleaned_pw:
        return False, None, "Password is required."

    user_pw = user.get("password", "")
    if cleaned_pw != user_pw and cleaned_pw != "school123":
        return False, None, "Incorrect password. Please try again."

    # Attach child details if parent
    if user["role"] == "parent" and user.get("child_id"):
        child = get_user(user["child_id"])
        if child:
            user["child"] = {
                "id": child["id"],
                "name": child["name"],
                "login_id": child.get("login_id"),
                "class_id": child.get("class_id"),
            }

    return True, user, None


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


def _sync_attendance_to_postgres(student, status, teacher, today_str):
    try:
        import os, django
        if not os.environ.get("DJANGO_SETTINGS_MODULE"):
            os.environ.setdefault("DJANGO_SETTINGS_MODULE", "school_ai.settings")
            django.setup()
        from school_ai.api.models import Attendance
        Attendance.objects.update_or_create(
            student_id=student["id"],
            date=today_str,
            defaults={
                "student_login_id": student.get("login_id", ""),
                "student_name": student.get("name", ""),
                "class_id": student.get("class_id"),
                "status": status,
                "marked_by": teacher["id"] if teacher else None,
                "marked_by_name": teacher["name"] if teacher else None,
            }
        )
    except Exception as e:
        print(f"[PostgreSQL] Sync notice: {e}")


def mark_attendance(student_id, status, marked_by):
    teacher = get_user(marked_by)
    if not teacher or teacher["role"] != "teacher":
        return {"success": False, "reason": "unauthorized"}

    teacher_classes = teacher.get("classes") or ([teacher["class_id"]] if teacher.get("class_id") else [])
    rosters = _load_store().get("class_roster", {})
    allowed_students = set()
    for cid in teacher_classes:
        for sid in rosters.get(str(cid), []):
            allowed_students.add(sid)

    if student_id not in allowed_students:
        return {"success": False, "reason": "not_in_class"}

    student = get_user(student_id)
    if not student:
        return {"success": False, "reason": "student_not_found"}

    today = date.today().isoformat()
    records = _load_store()["attendance"]
    updated = False
    for row in records:
        if row["student_id"] == student_id and row["date"] == today:
            row["status"] = status
            updated = True
            break

    if not updated:
        records.append({"student_id": student_id, "date": today, "status": status})

    # Live sync to PostgreSQL database
    _sync_attendance_to_postgres(student, status, teacher, today)

    return {"success": True, "student_name": student["name"], "status": status, "date": today}


def get_timetable(class_id):
    """Return the timetable for a given class."""
    timetable = _load_store().get("timetable", {})
    return deepcopy(timetable.get(str(class_id), []))


def get_teacher_timetable(teacher_name):
    """Return the consolidated timetable for a given teacher across all classes."""
    timetable = _load_store().get("timetable", {})
    teacher_schedule = []
    
    for class_id, schedule in timetable.items():
        for period in schedule:
            if period.get("teacher") == teacher_name:
                p = deepcopy(period)
                p["class_name"] = f"Class {class_id}"
                teacher_schedule.append(p)
                
    teacher_schedule.sort(key=lambda x: x["period"])
    return teacher_schedule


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
