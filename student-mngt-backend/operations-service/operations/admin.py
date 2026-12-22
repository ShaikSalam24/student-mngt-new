from django.contrib import admin

from .models import Attendance, Examination, Fee, Notification


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = (
        "student_auth_user_id",
        "course_code",
        "attendance_date",
        "status",
    )
    list_filter = ("attendance_date", "status")
    search_fields = ("course_code", "student_auth_user_id")


@admin.register(Fee)
class FeeAdmin(admin.ModelAdmin):
    list_display = (
        "student_auth_user_id",
        "fee_type",
        "amount",
        "due_date",
        "status",
    )
    list_filter = ("status", "due_date")
    search_fields = ("fee_type", "transaction_reference")


@admin.register(Examination)
class ExaminationAdmin(admin.ModelAdmin):
    list_display = (
        "student_auth_user_id",
        "course_code",
        "exam_name",
        "exam_date",
        "status",
    )
    list_filter = ("exam_date", "status")
    search_fields = ("course_code", "exam_name")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "recipient_auth_user_id",
        "audience",
        "is_read",
        "created_at",
    )
    list_filter = ("audience", "is_read")
    search_fields = ("title", "message")
