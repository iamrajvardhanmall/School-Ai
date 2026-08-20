from django.contrib import admin
from .models import SchoolUser, Attendance, Notice, Exam, FeeRecord


@admin.register(SchoolUser)
class SchoolUserAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "login_id", "role", "email", "class_id", "teacher_id")
    list_filter = ("role", "class_id")
    search_fields = ("name", "login_id", "email")
    ordering = ("id",)


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "student_name",
        "student_login_id",
        "student_id",
        "class_id",
        "date",
        "status",
        "marked_by_name",
        "updated_at",
    )
    list_filter = ("status", "date", "class_id")
    search_fields = ("student_name", "student_login_id", "marked_by_name")
    ordering = ("-date", "-updated_at")
    list_per_page = 25


@admin.register(Notice)
class NoticeAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "category", "target", "date")
    list_filter = ("category", "target")
    search_fields = ("title", "content")


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ("id", "class_id", "subject", "date", "time", "room")
    list_filter = ("class_id", "subject")
    search_fields = ("subject", "portion")


@admin.register(FeeRecord)
class FeeRecordAdmin(admin.ModelAdmin):
    list_display = ("student_id", "student_name", "total_fees", "paid", "due", "status", "due_date")
    list_filter = ("status",)
    search_fields = ("student_name", "student_id")


