from rest_framework import routers
from .views import StorageViewSet, ModelCandidateViewSet

router = routers.DefaultRouter()
router.register(r'management', StorageViewSet, basename='storage-management')
router.register(r'candidates', ModelCandidateViewSet)

urlpatterns = router.urls
