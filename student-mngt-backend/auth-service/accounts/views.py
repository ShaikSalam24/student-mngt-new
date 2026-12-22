from django.shortcuts import render

# Create your views here.

from rest_framework import generics, viewsets
from .serializers import RegisterSerializer
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    AdminUserSerializer,
    LoginSerializer,
    UserSettingsSerializer,
)
from .models import User
from .permissions import IsAdmin

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        return Response(
            {
                "message": "Registration successful. Your account is pending approval.",
                "user": {
                    "id": str(user.id),
                    "full_name": user.full_name,
                    "email": user.email,
                    "phone": user.phone,
                    "role": user.role,
                    "status": user.status,
                }
            },
            status=status.HTTP_201_CREATED
        )




class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        refresh = RefreshToken.for_user(user)
        refresh["role"] = user.role
        refresh["status"] = user.status
        refresh["email"] = user.email
        refresh["full_name"] = user.full_name

        return Response({
            "message": "Login successful.",
            "user": {
                "id": str(user.id),
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
                "status": user.status,
            },
            "tokens": {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }
        }, status=status.HTTP_200_OK)
from rest_framework.permissions import IsAuthenticated
from .serializers import UserProfileSerializer

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSettingsSerializer(
            request.user,
            context={"request": request},
        )

        return Response({
            "message": "User profile retrieved successfully.",
            "user": serializer.data
        }, status=status.HTTP_200_OK)

    def patch(self, request):
        serializer = UserSettingsSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response({
            "message": "Profile updated successfully.",
            "user": UserSettingsSerializer(
                user,
                context={"request": request},
            ).data,
        })


class UserRecipientView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        queryset = User.objects.filter(is_active=True)
        user_id = request.query_params.get("user_id")
        role = request.query_params.get("role")

        if user_id:
            queryset = queryset.filter(pk=user_id)
        elif role and role != "ALL":
            queryset = queryset.filter(role=role)

        recipients = [
            {
                "id": str(user.id),
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
            }
            for user in queryset.order_by("full_name")
        ]

        return Response({"recipients": recipients})


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdmin]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()

        if str(instance.pk) == str(request.user.pk):
            return Response(
                {"detail": "You cannot delete your own account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response(
                {"error": "Refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)

            token_user_id = str(token.payload.get("user_id"))

            if token_user_id != str(request.user.pk):
                return Response(
                    {"error": "Invalid refresh token for this user."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            token.blacklist()

            return Response(
                {"message": "Logout successful."},
                status=status.HTTP_200_OK
            )

        except TokenError:
            return Response(
                {"error": "Invalid or expired refresh token."},
                status=status.HTTP_400_BAD_REQUEST
            )

from rest_framework.permissions import IsAuthenticated
from .permissions import (
    IsSuperAdmin,
    IsAdmin,
    IsStudent,
    IsFaculty,
    IsParent,
)


class RoleAccessView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "message": "Authenticated successfully.",
            "role": request.user.role,
        })


class AdminTestView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response({
            "message": "Welcome to the UNIVERA Admin API."
        })


class StudentTestView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        return Response({
            "message": "Welcome to the UNIVERA Student API."
        })


class FacultyTestView(APIView):
    permission_classes = [IsFaculty]

    def get(self, request):
        return Response({
            "message": "Welcome to the UNIVERA Faculty API."
        })


class ParentTestView(APIView):
    permission_classes = [IsParent]

    def get(self, request):
        return Response({
            "message": "Welcome to the UNIVERA Parent API."
        })


class SuperAdminTestView(APIView):
    permission_classes = [IsSuperAdmin]

    def get(self, request):
        return Response({
            "message": "Welcome to the UNIVERA Super Admin API."
        })
