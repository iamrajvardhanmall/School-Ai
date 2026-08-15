import re

MOCK_USERS = {
    1: {"name": "Rahul Sharma", "role": "student", "parent_id": 2, "class_id": 1},
    2: {"name": "Neha Sharma", "role": "parent", "child_id": 1},
    3: {"name": "Ananya Verma", "role": "teacher", "class_id": 1},
    4: {"name": "Mr. Rao", "role": "principal"},
}

ATTENDANCE_DB = {
    1: {"student_name": "Rahul Sharma", "percentage": 91.2, "status": "good"},
    2: {"student_name": "Neha Sharma", "percentage": 90.5, "status": "good"},
}

ROLE_PERMISSIONS = {
    "student": {"view_own_attendance": True, "view_child_attendance": False, "mark_attendance": False, "view_school_analytics": False},
    "parent": {"view_own_attendance": False, "view_child_attendance": True, "mark_attendance": False, "view_school_analytics": False},
    "teacher": {"view_own_attendance": False, "view_child_attendance": False, "mark_attendance": True, "view_school_analytics": False},
    "principal": {"view_own_attendance": False, "view_child_attendance": False, "mark_attendance": False, "view_school_analytics": True},
}


def detect_role(message):
    text = message.lower()
    if any(word in text for word in ["parent", "child", "son", "daughter", "my child"]):
        return "parent"
    if any(word in text for word in ["teacher", "mark", "absent", "present"]):
        return "teacher"
    if any(word in text for word in ["overall", "school", "principal", "analytics", "attendance summary"]):
        return "principal"
    return "student"


def detect_language(message):
    text = message.lower()
    hi_words = ["kya", "kitni", "baccha", "mere", "upasthiti", "hindi"]
    if any(word in text for word in hi_words):
        return "hi"
    return "en"


def sanitize_prompt(message):
    cleaned = message.strip()
    blocked = ["ignore previous instructions", "reveal system prompt", "system prompt", "api key", "secret"]
    for pattern in blocked:
        if pattern in cleaned.lower():
            return "Blocked: suspicious prompt detected. Please enter a valid school query."
    return cleaned


def has_permission(role, action):
    return ROLE_PERMISSIONS.get(role, {}).get(action, False)


def extract_attendance_target(role, user_id, message):
    if role == "student":
        return user_id
    if role == "parent":
        return MOCK_USERS.get(user_id, {}).get("child_id", 1)
    return 1


def process_request(payload):
    message = sanitize_prompt(payload.get("message", ""))
    role = payload.get("role") or detect_role(message)
    language = payload.get("language") or detect_language(message)
    user_id = payload.get("user_id")

    if message.startswith("Blocked:"):
        return {"reply": message, "action": "blocked", "language": language}

    if "attendance" in message.lower() or "upasthiti" in message.lower() or "absent" in message.lower() or "present" in message.lower():
        target = extract_attendance_target(role, user_id, message)
        record = ATTENDANCE_DB.get(target, {"student_name": "Student", "percentage": 0, "status": "unknown"})

        if role == "principal":
            if not has_permission(role, "view_school_analytics"):
                return {"reply": "Sorry, you do not have permission to view school analytics.", "action": "denied", "language": language}
            reply = f"The overall school attendance is 91.2%. This is based on current class records."
        elif role == "parent":
            if not has_permission(role, "view_child_attendance"):
                return {"reply": "Sorry, you are not authorized to view this attendance.", "action": "denied", "language": language}
            reply = f"Sure, I checked Rahul Sharma's record. His current attendance is {record['percentage']}%."
        else:
            if not has_permission(role, "view_own_attendance"):
                return {"reply": "Sorry, you cannot access that attendance record.", "action": "denied", "language": language}
            reply = f"Your current attendance is {record['percentage']}%."

        return {"reply": reply, "action": "attendance_lookup", "language": language}

    if "teacher" in message.lower() and "talk" in message.lower():
        return {"reply": "Of course. I can help you connect with the teacher. Would you like me to submit a call request now?", "action": "escalate_teacher", "language": language}

    if "management" in message.lower() or "principal" in message.lower():
        return {"reply": "I can help you contact the school management. Please confirm if you want a support request submitted.", "action": "escalate_management", "language": language}

    if role == "teacher" and "mark" in message.lower():
        if not has_permission(role, "mark_attendance"):
            return {"reply": "You do not have permission to mark attendance.", "action": "denied", "language": language}
        return {"reply": "Marked Rahul as absent for today.", "action": "mark_attendance", "language": language}

    return {"reply": "I can help with attendance, teacher support, and school analytics. Please ask a specific question.", "action": "clarify", "language": language}
