
from rest_framework import serializers
from .models import User
from django.contrib.auth import authenticate



class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "password",
        ]
        read_only_fields = ["id"]

    def validate_email(self, value):
        email = value.strip().lower()

        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return email

    def create(self, validated_data):
        password = validated_data.pop("password")

        return User.objects.create_user(
            password=password,
            role=User.Role.STUDENT,
            status=User.Status.PENDING,
            gender="",
            address="",
            city="",
            state="",
            postal_code="",
            **validated_data
        )

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"}
    )

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        password = attrs["password"]

        user = authenticate(
            request=self.context.get("request"),
            email=email,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        if user.status != User.Status.APPROVED:
            raise serializers.ValidationError(
                f"Your account is {user.status.lower()}. "
                "Please contact the administrator."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "Your account is inactive."
            )

        attrs["user"] = user
        return attrs

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "profile_image",
            "date_of_birth",
            "gender",
            "address",
            "city",
            "state",
            "postal_code",
            "role",
            "status",
            "date_joined",
        ]
        read_only_fields = fields


class UserSettingsSerializer(serializers.ModelSerializer):
    profile_image = serializers.FileField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "profile_image",
            "date_of_birth",
            "gender",
            "address",
            "city",
            "state",
            "postal_code",
            "role",
            "status",
            "date_joined",
        ]
        read_only_fields = ["id", "role", "status", "date_joined"]

    def validate_email(self, value):
        email = value.strip().lower()
        queryset = User.objects.filter(email__iexact=email)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return email

    def validate_profile_image(self, value):
        if not value:
            return value

        content_type = getattr(value, "content_type", "")
        if content_type and not content_type.startswith("image/"):
            raise serializers.ValidationError(
                "The profile image must be an image file."
            )

        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "The profile image must be smaller than 5 MB."
            )

        return value


class AdminUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "password",
            "role",
            "status",
            "is_active",
            "date_joined",
        ]
        read_only_fields = ["id", "date_joined"]

    def validate_email(self, value):
        email = value.strip().lower()
        queryset = User.objects.filter(email__iexact=email)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return email

    def validate(self, attrs):
        request = self.context.get("request")

        if not self.instance and not attrs.get("password"):
            raise serializers.ValidationError(
                {"password": "A password is required when creating a user."}
            )

        requested_role = attrs.get("role")
        if (
            requested_role == User.Role.SUPER_ADMIN
            and request
            and request.user.role != User.Role.SUPER_ADMIN
        ):
            raise serializers.ValidationError(
                {"role": "Only a Super Admin can create a Super Admin account."}
            )

        if (
            self.instance
            and self.instance.role == User.Role.SUPER_ADMIN
            and request
            and request.user.role != User.Role.SUPER_ADMIN
        ):
            raise serializers.ValidationError(
                "Only a Super Admin can modify another Super Admin account."
            )

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(
            password=password,
            gender="",
            address="",
            city="",
            state="",
            postal_code="",
            **validated_data,
        )

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for field, value in validated_data.items():
            setattr(instance, field, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance
