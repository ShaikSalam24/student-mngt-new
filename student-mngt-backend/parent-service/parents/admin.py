from django.contrib import admin

from .models import ParentProfile, StudentParentRelationship


@admin.register(ParentProfile)
class ParentProfileAdmin(admin.ModelAdmin):
    list_display = ("auth_user_id", "phone", "occupation", "status")
    list_filter = ("status",)
    search_fields = ("auth_user_id", "phone", "occupation")


@admin.register(StudentParentRelationship)
class StudentParentRelationshipAdmin(admin.ModelAdmin):
    list_display = (
        "parent",
        "student_auth_user_id",
        "relationship_type",
        "is_primary",
        "status",
    )
    list_filter = ("relationship_type", "is_primary", "status")
