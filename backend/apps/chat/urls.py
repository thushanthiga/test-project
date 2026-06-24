from rest_framework import routers
from .views import AgentViewSet, ConversationViewSet

router = routers.DefaultRouter()
router.register(r'agents', AgentViewSet)
router.register(r'conversations', ConversationViewSet)

urlpatterns = router.urls
