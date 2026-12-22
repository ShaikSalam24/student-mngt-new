from django.contrib import admin

from .models import Department, FacultyProfile, TeachingAssignment


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "code")


@admin.register(FacultyProfile)
class FacultyProfileAdmin(admin.ModelAdmin):
    list_display = (
        "employee_number",
        "department",
        "designation",
        "status",
        "joining_date",
    )
    list_filter = ("department", "status")
    search_fields = ("employee_number", "designation", "specialization")


@admin.register(TeachingAssignment)
class TeachingAssignmentAdmin(admin.ModelAdmin):
    list_display = (
        "faculty",
        "course_code",
        "course_name",
        "academic_year",
        "semester",
        "status",
    )
    list_filter = ("academic_year", "semester", "status")
    search_fields = ("course_code", "course_name")
