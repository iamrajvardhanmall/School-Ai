from django.contrib import admin
from django.urls import path

from school_ai.api.views import (
    analytics_view,
    attendance_view,
    chat_view,
    escalation_list_view,
    escalation_view,
    exams_view,
    fees_view,
    health_view,
    languages_view,
    login_view,
    mark_attendance_view,
    notices_view,
    timetable_view,
    user_view,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_view, name="health"),
    path("api/login/", login_view, name="login"),
    path("api/languages/", languages_view, name="languages"),
    path("api/chat/", chat_view, name="chat"),
    path("api/attendance/", attendance_view, name="attendance"),
    path("api/attendance/mark/", mark_attendance_view, name="mark_attendance"),
    path("api/analytics/", analytics_view, name="analytics"),
    path("api/escalation/", escalation_view, name="escalation"),
    path("api/escalation/list/", escalation_list_view, name="escalation_list"),
    path("api/timetable/", timetable_view, name="timetable"),
    path("api/notices/", notices_view, name="notices"),
    path("api/fees/", fees_view, name="fees"),
    path("api/exams/", exams_view, name="exams"),
    path("api/users/<int:user_id>/", user_view, name="user"),
]
