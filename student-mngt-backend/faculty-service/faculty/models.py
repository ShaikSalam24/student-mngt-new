import uuid

from django.db import models


class Department(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "faculty_departments"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class FacultyProfile(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        ON_LEAVE = "ON_LEAVE", "On Leave"
        INACTIVE = "INACTIVE", "Inactive"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auth_user_id = models.UUIDField(unique=True)
    employee_number = models.CharField(max_length=30, unique=True)
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="faculty_profiles",
    )
    designation = models.CharField(max_length=100)
    specialization = models.CharField(max_length=150, blank=True)
    phone = models.CharField(max_length=16, blank=True)
    office_location = models.CharField(max_length=150, blank=True)
    joining_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "faculty_profiles"
        ordering = ["employee_number"]

    def __str__(self):
        return f"{self.employee_number} - {self.designation}"


class TeachingAssignment(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    faculty = models.ForeignKey(
        FacultyProfile,
        on_delete=models.PROTECT,
        related_name="teaching_assignments",
    )
    course_code = models.CharField(max_length=30)
    course_name = models.CharField(max_length=150)
    academic_year = models.CharField(max_length=9)
    semester = models.PositiveSmallIntegerField()
    section = models.CharField(max_length=20, blank=True)
    schedule = models.CharField(max_length=250, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "teaching_assignments"
        ordering = ["-academic_year", "semester", "course_code"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "faculty",
                    "course_code",
                    "academic_year",
                    "semester",
                    "section",
                ],
                name="unique_faculty_course_term",
            )
        ]

    def __str__(self):
        return f"{self.course_code} - {self.faculty.employee_number}"
