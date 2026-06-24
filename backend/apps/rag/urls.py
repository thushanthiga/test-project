from rest_framework import routers
from .views import DocumentViewSet, DocumentChunkViewSet

router = routers.DefaultRouter()
router.register(r'documents', DocumentViewSet)
router.register(r'chunks', DocumentChunkViewSet)

urlpatterns = router.urls
