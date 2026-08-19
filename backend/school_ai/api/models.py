from django.db import models


class Attendance(models.Model):
    student_id = models.IntegerField(db_index=True)
    student_login_id = models.CharField(max_length=20, blank=True, null=True, db_index=True)
    student_name = models.CharField(max_length=150, blank=True, null=True)
    class_id = models.IntegerField(blank=True, null=True, db_index=True)
    date = models.DateField(db_index=True)
    status = models.CharField(max_length=20)  # 'present' or 'absent'
    marked_by = models.IntegerField(blank=True, null=True)  # teacher user id
    marked_by_name = models.CharField(max_length=150, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "attendance"
        unique_together = ("student_id", "date")
        verbose_name = "Attendance Record"
        verbose_name_plural = "Attendance Records"

    def __str__(self):
        return f"{self.student_name} ({self.student_login_id}) - {self.date}: {self.status}"
