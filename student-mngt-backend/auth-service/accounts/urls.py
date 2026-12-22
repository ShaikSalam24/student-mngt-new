
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    LoginView,
    UserProfileView,
    LogoutView,
    RoleAccessView,
    AdminTestView,
    StudentTestView,
    FacultyTestView,
    ParentTestView,
    SuperAdminTestView,
    UserViewSet,
    UserRecipientView,
)

router = DefaultRouter()
router.register("users", UserViewSet, basename="admin-user")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("me/", UserProfileView.as_view(), name="user-profile"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),

    path("role/", RoleAccessView.as_view()),
    path("users/recipients/", UserRecipientView.as_view()),
    path("admin/test/", AdminTestView.as_view()),
    path("student/test/", StudentTestView.as_view()),
    path("faculty/test/", FacultyTestView.as_view()),
    path("parent/test/", ParentTestView.as_view()),
    path("super-admin/test/", SuperAdminTestView.as_view()),
    path("", include(router.urls)),
]
