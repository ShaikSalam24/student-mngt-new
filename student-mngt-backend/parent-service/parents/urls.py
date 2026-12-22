from rest_framework.routers import DefaultRouter

from .views import ParentProfileViewSet, StudentParentRelationshipViewSet

router = DefaultRouter()
router.register("profiles", ParentProfileViewSet, basename="parent-profile")
router.register(
    "relationships",
    StudentParentRelationshipViewSet,
    basename="student-parent-relationship",
)

urlpatterns = router.urls
