from rest_framework import routers
from .views import APIKeyViewSet, LocalModelViewSet, LLMRouterViewSet

router = routers.DefaultRouter()
router.register(r'keys', APIKeyViewSet)
router.register(r'local-models', LocalModelViewSet)
router.register(r'router', LLMRouterViewSet, basename='llm-router')

urlpatterns = router.urls
