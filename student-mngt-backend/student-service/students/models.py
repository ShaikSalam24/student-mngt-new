from django.db import models

# Create your models here.


import uuid

from django.db import models
from django.utils import timezone


def course_registration_year():
    year = timezone.localdate().year
    return f"{year}-{year + 1}"


class StudentProfile(models.Model):

    class Gender(models.TextChoices):
        MALE = "MALE", "Male"
        FEMALE = "FEMALE", "Female"
        OTHER = "OTHER", "Other"
        PREFER_NOT_TO_SAY = "PREFER_NOT_TO_SAY", "Prefer not to say"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # UUID from Auth Service. No cross-database ForeignKey.
    auth_user_id = models.UUIDField(unique=True)

    admission_number = models.CharField(
        max_length=30,
        unique=True,
        null=True,
        blank=True
    )

    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(
        max_length=25,
        choices=Gender.choices,
        blank=True
    )

    phone = models.CharField(max_length=16, blank=True)
    alternate_phone = models.CharField(max_length=16, blank=True)

    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=10, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "student_profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return str(self.admission_number or self.auth_user_id)


class Department(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "departments"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Program(models.Model):

    class DegreeType(models.TextChoices):
        DIPLOMA = "DIPLOMA", "Diploma"
        UG = "UG", "Undergraduate"
        PG = "PG", "Postgraduate"
        PHD = "PHD", "Doctoral"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="programs"
    )

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=30, unique=True)
    degree_type = models.CharField(
        max_length=20,
        choices=DegreeType.choices
    )
    duration_years = models.PositiveSmallIntegerField()
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "programs"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Course(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="courses"
    )

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=30, unique=True)
    description = models.TextField(blank=True)
    credits = models.PositiveSmallIntegerField(default=3)
    semester = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "courses"
        ordering = ["department", "code"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class CourseRegistration(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        DROPPED = "DROPPED", "Dropped"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )
    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="course_registrations",
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.PROTECT,
        related_name="registrations",
    )
    academic_year = models.CharField(max_length=9)
    semester = models.PositiveSmallIntegerField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )
    registered_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "course_registrations"
        ordering = ["-academic_year", "semester", "course__code"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "course", "academic_year", "semester"],
                name="unique_student_course_registration_term",
            )
        ]

    def __str__(self):
        return f"{self.student} - {self.course.code} - {self.academic_year}"


class Admission(models.Model):

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        CANCELLED = "CANCELLED", "Cancelled"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="admissions"
    )

    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name="admissions"
    )

    application_number = models.CharField(
        max_length=40,
        unique=True
    )

    application_date = models.DateField(auto_now_add=True)

    admission_status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SUBMITTED
    )

    remarks = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "admissions"
        ordering = ["-application_date"]

    def __str__(self):
        return self.application_number


class Enrollment(models.Model):

    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        DROPPED = "DROPPED", "Dropped"
        SUSPENDED = "SUSPENDED", "Suspended"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="enrollments"
    )

    program = models.ForeignKey(
        Program,
        on_delete=models.PROTECT,
        related_name="enrollments"
    )

    academic_year = models.CharField(max_length=9)
    semester = models.PositiveSmallIntegerField()
    enrollment_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "enrollments"
        ordering = ["-academic_year", "semester"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "student",
                    "academic_year",
                    "semester"
                ],
                name="unique_student_academic_semester"
            )
        ]

    def __str__(self):
        return (
            f"{self.student} - "
            f"{self.academic_year} - "
            f"Semester {self.semester}"
        )


class AcademicRecord(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="academic_records"
    )

    course_code = models.CharField(max_length=30)
    course_name = models.CharField(max_length=150)
    academic_year = models.CharField(max_length=9)
    semester = models.PositiveSmallIntegerField()
    credits = models.PositiveSmallIntegerField(default=3)
    grade = models.CharField(max_length=5, blank=True)
    grade_points = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "academic_records"
        ordering = ["-academic_year", "semester", "course_code"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "student",
                    "academic_year",
                    "semester",
                    "course_code"
                ],
                name="unique_student_course_term"
            )
        ]

    def __str__(self):
        return f"{self.student} - {self.course_code}"


class StudentDocument(models.Model):
    class DocumentType(models.TextChoices):
        ID_PROOF = "ID_PROOF", "ID Proof"
        TRANSCRIPT = "TRANSCRIPT", "Transcript"
        CERTIFICATE = "CERTIFICATE", "Certificate"
        APPLICATION = "APPLICATION", "Application"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        VERIFIED = "VERIFIED", "Verified"
        REJECTED = "REJECTED", "Rejected"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        related_name="documents"
    )

    document_type = models.CharField(
        max_length=20,
        choices=DocumentType.choices,
        default=DocumentType.OTHER
    )
    title = models.CharField(max_length=150)
    file_url = models.URLField(max_length=500)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    notes = models.TextField(blank=True)

    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "student_documents"
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"{self.title} ({self.student})"
