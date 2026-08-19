from rest_framework.decorators import api_view
from rest_framework.response import Response

from school_ai.assistant import process_request
from school_ai.i18n import SUPPORTED_LANGUAGES, TTS_LOCALE
from school_ai.mock_api import (
    authenticate_user,
    get_child_for_parent,
    get_escalation_requests,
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
from school_ai.security import authorize_request, has_permission


@api_view(["POST"])
def login_view(request):
    payload = request.data or {}
    login_id = payload.get("login_id") or payload.get("id") or ""
    password = payload.get("password") or ""
    role = payload.get("role")
    success, user, error_msg = authenticate_user(login_id, role, password)
    if not success:
        return Response({"success": False, "error": error_msg}, status=400)

    safe_user = {
        "id": user["id"],
        "login_id": user.get("login_id"),
        "name": user["name"],
        "role": user["role"],
        "email": user.get("email"),
        "class_id": user.get("class_id"),
        "child": user.get("child"),
        "child_id": user.get("child_id"),
    }
    return Response({"success": True, "user": safe_user})


@api_view(["GET"])
def health_view(request):
    return Response({"status": "ok", "project": "School AI Assistant"})


@api_view(["GET"])
def languages_view(request):
    return Response({
        "languages": SUPPORTED_LANGUAGES,
        "tts_locales": TTS_LOCALE,
    })


@api_view(["POST"])
def chat_view(request):
    payload = request.data or {}
    result = process_request(payload)
    return Response(result)


@api_view(["GET"])
def attendance_view(request):
    user_id = int(request.query_params.get("user_id", 0))
    role = request.query_params.get("role", "")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized:
        return Response({"error": "unauthorized"}, status=403)

    if role == "student" and has_permission(role, "view_own_attendance"):
        return Response(get_student_attendance(user_id))
    if role == "parent" and has_permission(role, "view_child_attendance"):
        child = get_child_for_parent(user_id)
        if child:
            return Response(get_student_attendance(child["id"]))
    return Response({"error": "forbidden"}, status=403)


@api_view(["POST"])
def mark_attendance_view(request):
    payload = request.data or {}
    user_id = payload.get("user_id")
    role = payload.get("role")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "mark_attendance"):
        return Response({"error": "forbidden"}, status=403)

    result = mark_attendance(
        payload.get("student_id"),
        payload.get("status", "absent"),
        user_id,
    )
    status_code = 200 if result.get("success") else 403
    return Response(result, status=status_code)


@api_view(["GET"])
def analytics_view(request):
    user_id = int(request.query_params.get("user_id", 0))
    role = request.query_params.get("role", "")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "view_school_analytics"):
        return Response({"error": "forbidden"}, status=403)
    return Response(get_school_summary())


@api_view(["POST"])
def escalation_view(request):
    payload = request.data or {}
    user_id = payload.get("user_id")
    role = payload.get("role")
    escalation_type = payload.get("type")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "escalate"):
        return Response({"error": "forbidden"}, status=403)

    result = submit_escalation(user_id, escalation_type)
    status_code = 200 if result.get("success") else 400
    return Response(result, status=status_code)


@api_view(["GET"])
def escalation_list_view(request):
    return Response({"requests": get_escalation_requests()})


@api_view(["GET"])
def timetable_view(request):
    user_id = int(request.query_params.get("user_id", 0))
    role = request.query_params.get("role", "")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "view_timetable"):
        return Response({"error": "forbidden"}, status=403)
    class_id = user.get("class_id") if user else 1
    if role == "parent":
        child = get_child_for_parent(user_id)
        class_id = child.get("class_id") if child else 1
    return Response({"class_id": class_id, "schedule": get_timetable(class_id or 1)})


@api_view(["GET"])
def notices_view(request):
    return Response({"notices": get_notices()})


@api_view(["GET"])
def fees_view(request):
    user_id = int(request.query_params.get("user_id", 0))
    role = request.query_params.get("role", "")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "view_fee_status"):
        return Response({"error": "forbidden"}, status=403)
    target_id = user_id
    if role == "parent":
        child = get_child_for_parent(user_id)
        target_id = child["id"] if child else user_id
    return Response({"fee": get_fee_status(target_id)})


@api_view(["GET"])
def exams_view(request):
    user_id = int(request.query_params.get("user_id", 0))
    role = request.query_params.get("role", "")
    authorized, user, _ = authorize_request(user_id, role)
    if not authorized or not has_permission(role, "view_exam_schedule"):
        return Response({"error": "forbidden"}, status=403)
    class_id = user.get("class_id") if user else 1
    if role == "parent":
        child = get_child_for_parent(user_id)
        class_id = child.get("class_id") if child else 1
    return Response({"exams": get_exam_schedule(class_id or 1)})


@api_view(["GET"])
def user_view(request, user_id):
    user = get_user(int(user_id))
    if not user:
        return Response({"error": "not_found"}, status=404)
    safe_user = {key: user[key] for key in ("id", "name", "role", "email") if key in user}
    return Response(safe_user)
