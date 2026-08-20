from django.db import models


class SchoolUser(models.Model):
    login_id = models.CharField(max_length=50, unique=True, db_index=True)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=30)  # student, parent, teacher, principal, admin
    email = models.EmailField(blank=True, null=True)
    password = models.CharField(max_length=128)
    parent_id = models.IntegerField(blank=True, null=True)
    child_id = models.IntegerField(blank=True, null=True)
    class_id = models.IntegerField(blank=True, null=True)
    teacher_id = models.IntegerField(blank=True, null=True)
    classes = models.JSONField(blank=True, null=True)

    class Meta:
        db_table = "school_users"
        verbose_name = "School User"
        verbose_name_plural = "School Users"

    def __str__(self):
        return f"{self.name} ({self.login_id} - {self.role})"


class Attendance(models.Model):
    student_id = models.IntegerField(db_index=True)
    student_login_id = models.CharField(max_length=50, blank=True, null=True, db_index=True)
    student_name = models.CharField(max_length=150, blank=True, null=True)
    class_id = models.IntegerField(blank=True, null=True, db_index=True)
    date = models.DateField(db_index=True)
    status = models.CharField(max_length=20)  # 'present' or 'absent'
    marked_by = models.IntegerField(blank=True, null=True)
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


class Notice(models.Model):
    title = models.CharField(max_length=255)
    date = models.CharField(max_length=50, blank=True, null=True)
    category = models.CharField(max_length=50, blank=True, null=True)
    content = models.TextField(blank=True, null=True)
    target = models.CharField(max_length=50, blank=True, null=True)

    class Meta:
        db_table = "notices"
        verbose_name = "School Notice"
        verbose_name_plural = "School Notices"

    def __str__(self):
        return self.title


class Exam(models.Model):
    class_id = models.IntegerField(db_index=True)
    subject = models.CharField(max_length=100)
    date = models.CharField(max_length=50)
    time = models.CharField(max_length=50, blank=True, null=True)
    room = models.CharField(max_length=50, blank=True, null=True)
    portion = models.TextField(blank=True, null=True)

    class Meta:
        db_table = "exams"
        verbose_name = "Exam Schedule"
        verbose_name_plural = "Exam Schedules"

    def __str__(self):
        return f"Class {self.class_id}: {self.subject} ({self.date})"


class FeeRecord(models.Model):
    student_id = models.IntegerField(unique=True, db_index=True)
    student_name = models.CharField(max_length=150, blank=True, null=True)
    total_fees = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    due = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    due_date = models.CharField(max_length=50, blank=True, null=True)
    status = models.CharField(max_length=50, default="Pending")

    class Meta:
        db_table = "fees"
        verbose_name = "Fee Record"
        verbose_name_plural = "Fee Records"

    def __str__(self):
        return f"{self.student_name} - Due: ₹{self.due} ({self.status})"

