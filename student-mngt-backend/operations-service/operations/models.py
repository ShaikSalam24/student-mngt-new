import uuid

from django.db import models


class Attendance(models.Model):
    class Status(models.TextChoices):
        PRESENT = "PRESENT", "Present"
        ABSENT = "ABSENT", "Absent"
        LATE = "LATE", "Late"
        EXCUSED = "EXCUSED", "Excused"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student_auth_user_id = models.UUIDField()
    course_code = models.CharField(max_length=30)
    attendance_date = models.DateField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PRESENT,
    )
    remarks = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "attendance_records"
        ordering = ["-attendance_date", "course_code"]
        constraints = [
            models.UniqueConstraint(
                fields=["student_auth_user_id", "course_code", "attendance_date"],
                name="unique_student_attendance",
            )
        ]

    def __str__(self):
        return f"{self.student_auth_user_id} - {self.course_code}"


class Fee(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PAID = "PAID", "Paid"
        OVERDUE = "OVERDUE", "Overdue"
        CANCELLED = "CANCELLED", "Cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student_auth_user_id = models.UUIDField()
    course_code = models.CharField(max_length=30, blank=True)
    fee_type = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    due_date = models.DateField()
    paid_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    transaction_reference = models.CharField(max_length=100, blank=True)
    razorpay_order_id = models.CharField(max_length=100, blank=True)
    razorpay_payment_id = models.CharField(max_length=100, blank=True)
    razorpay_signature = models.CharField(max_length=255, blank=True)
    payment_email_sent = models.BooleanField(default=False)
    payment_email_error = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "fees"
        ordering = ["due_date"]

    def __str__(self):
        return f"{self.fee_type} - {self.student_auth_user_id}"


class Examination(models.Model):
    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student_auth_user_id = models.UUIDField()
    course_code = models.CharField(max_length=30)
    exam_name = models.CharField(max_length=150)
    exam_date = models.DateField()
    max_marks = models.DecimalField(max_digits=6, decimal_places=2)
    obtained_marks = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        null=True,
        blank=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SCHEDULED,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "examinations"
        ordering = ["exam_date", "course_code"]

    def __str__(self):
        return f"{self.exam_name} - {self.course_code}"


class Notification(models.Model):
    class Audience(models.TextChoices):
        ALL = "ALL", "All"
        STUDENT = "STUDENT", "Students"
        FACULTY = "FACULTY", "Faculty"
        PARENT = "PARENT", "Parents"
        ADMIN = "ADMIN", "Administrators"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient_auth_user_id = models.UUIDField(null=True, blank=True)
    audience = models.CharField(
        max_length=20,
        choices=Audience.choices,
        default=Audience.ALL,
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    send_email = models.BooleanField(default=False)
    email_sent = models.BooleanField(default=False)
    email_sent_at = models.DateTimeField(null=True, blank=True)
    email_error = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
