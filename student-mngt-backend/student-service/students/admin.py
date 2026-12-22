from django.contrib import admin

# Register your models here.

from django.contrib import admin

from .models import (
    AcademicRecord,
    Course,
    CourseRegistration,
    StudentProfile,
    Department,
    Program,
    Admission,
    Enrollment,
    StudentDocument,
)


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "auth_user_id",
        "admission_number",
        "phone",
        "created_at",
    )
    search_fields = (
        "admission_number",
        "auth_user_id",
        "phone",
    )


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "is_active")
    search_fields = ("name", "code")
    list_filter = ("is_active",)


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "code",
        "department",
        "degree_type",
        "is_active",
    )
    list_filter = ("degree_type", "is_active")
    search_fields = ("name", "code")


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "code",
        "department",
        "credits",
        "semester",
        "is_active",
    )
    list_filter = ("department", "semester", "is_active")
    search_fields = ("name", "code")


@admin.register(CourseRegistration)
class CourseRegistrationAdmin(admin.ModelAdmin):
    list_display = (
        "student",
        "course",
        "academic_year",
        "semester",
        "status",
        "registered_at",
    )
    list_filter = ("academic_year", "semester", "status")
    search_fields = (
        "student__admission_number",
        "course__code",
        "course__name",
    )


@admin.register(Admission)
class AdmissionAdmin(admin.ModelAdmin):
    list_display = (
        "application_number",
        "student",
        "program",
        "admission_status",
        "application_date",
    )
    list_filter = ("admission_status",)
    search_fields = ("application_number",)


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = (
        "student",
        "program",
        "academic_year",
        "semester",
        "status",
    )
    list_filter = ("academic_year", "semester", "status")


@admin.register(AcademicRecord)
class AcademicRecordAdmin(admin.ModelAdmin):
    list_display = (
        "student",
        "course_code",
        "course_name",
        "academic_year",
        "semester",
        "grade",
    )
    list_filter = ("academic_year", "semester")
    search_fields = ("course_code", "course_name")


@admin.register(StudentDocument)
class StudentDocumentAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "student",
        "document_type",
        "status",
        "uploaded_at",
    )
    list_filter = ("document_type", "status")
    search_fields = ("title", "student__admission_number")
