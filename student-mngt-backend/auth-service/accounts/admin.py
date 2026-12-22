
from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "full_name",
        "email",
        "phone",
        "role",
        "status",
        "is_active",
        "date_joined",
    )

    list_filter = (
        "role",
        "status",
        "is_active",
        "date_joined",
    )

    search_fields = (
        "full_name",
        "email",
        "phone",
    )

    ordering = ("-date_joined",)

    readonly_fields = (
        "id",
        "date_joined",
        "updated_at",
    )
