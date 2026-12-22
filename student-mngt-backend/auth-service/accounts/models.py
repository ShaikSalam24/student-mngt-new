from django.db import models
from uuid import uuid4
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)

# Create your models here.
class UserManager(BaseUserManager):

    def create_user(
        self,
        email,
        full_name,
        password=None,
        **extra_fields
    ):
        if not email:
            raise ValueError("Email address is required.")

        if not full_name:
            raise ValueError("Full name is required.")

        email = self.normalize_email(email).lower()

        extra_fields.setdefault("role", "STUDENT")
        extra_fields.setdefault("status", "PENDING")
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("gender", "")
        extra_fields.setdefault("address", "")
        extra_fields.setdefault("city", "")
        extra_fields.setdefault("state", "")
        extra_fields.setdefault("postal_code", "")

        user = self.model(
            email=email,
            full_name=full_name,
            **extra_fields
        )

        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(
        self,
        email,
        full_name,
        password=None,
        **extra_fields
    ):
        extra_fields.setdefault("role", "SUPER_ADMIN")
        extra_fields.setdefault("status", "APPROVED")
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")

        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(
            email,
            full_name,
            password,
            **extra_fields
        )

class User(AbstractBaseUser, PermissionsMixin):

    class Role(models.TextChoices):
        SUPER_ADMIN = "SUPER_ADMIN", "Super Admin"
        ADMIN = "ADMIN", "Administrator"
        STUDENT = "STUDENT", "Student"
        FACULTY = "FACULTY", "Faculty"
        PARENT = "PARENT", "Parent"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        SUSPENDED = "SUSPENDED", "Suspended"

    id = models.UUIDField(
        primary_key=True,
        default=uuid4,
        editable=False
    )

    full_name = models.CharField(max_length=150)

    email = models.EmailField(
        max_length=254,
        unique=True
    )

    phone = models.CharField(
        max_length=16,
        blank=True
    )

    profile_image = models.FileField(
        upload_to="profile-images/%Y/%m",
        blank=True,
        null=True,
    )

    date_of_birth = models.DateField(null=True, blank=True)

    gender = models.CharField(max_length=25, blank=True, default="")

    address = models.TextField(blank=True, default="")

    city = models.CharField(max_length=100, blank=True, default="")

    state = models.CharField(max_length=100, blank=True, default="")

    postal_code = models.CharField(max_length=10, blank=True, default="")

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    is_active = models.BooleanField(default=True)

    is_staff = models.BooleanField(default=False)

    date_joined = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "users"
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.full_name} ({self.email})"
