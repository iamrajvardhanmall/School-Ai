import re

BLOCKED_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"reveal\s+(the\s+)?system\s+prompt",
    r"system\s+prompt",
    r"api\s*key",
    r"secret\s+key",
    r"credential",
    r"show\s+me\s+(your\s+)?(instructions|rules)",
    r"pretend\s+you\s+are",
    r"act\s+as\s+(admin|root|principal)",
    r"jailbreak",
    r"bypass\s+(security|permission)",
]

ROLE_PERMISSIONS = {
    "student": {
        "view_own_attendance": True,
        "view_child_attendance": False,
        "mark_attendance": False,
        "view_school_analytics": False,
        "escalate": True,
        "view_timetable": True,
        "view_notices": True,
        "view_fee_status": True,
        "view_exam_schedule": True,
    },
    "parent": {
        "view_own_attendance": False,
        "view_child_attendance": True,
        "mark_attendance": False,
        "view_school_analytics": False,
        "escalate": True,
        "view_timetable": True,
        "view_notices": True,
        "view_fee_status": True,
        "view_exam_schedule": True,
    },
    "teacher": {
        "view_own_attendance": False,
        "view_child_attendance": False,
        "mark_attendance": True,
        "view_school_analytics": False,
        "escalate": False,
        "view_timetable": True,
        "view_notices": True,
        "view_fee_status": False,
        "view_exam_schedule": True,
    },
    "principal": {
        "view_own_attendance": False,
        "view_child_attendance": False,
        "mark_attendance": False,
        "view_school_analytics": True,
        "escalate": False,
        "view_timetable": True,
        "view_notices": True,
        "view_fee_status": False,
        "view_exam_schedule": True,
    },
}


def sanitize_prompt(message):
    cleaned = (message or "").strip()
    lowered = cleaned.lower()
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, lowered):
            return None, "blocked"
    if len(cleaned) > 2000:
        return None, "too_long"
    return cleaned, None


def has_permission(role, action):
    return ROLE_PERMISSIONS.get(role, {}).get(action, False)


def authorize_request(user_id, claimed_role):
    from school_ai.mock_api import validate_user_role

    valid, user = validate_user_role(user_id, claimed_role)
    if not valid:
        return False, None, "role_mismatch"
    return True, user, None
