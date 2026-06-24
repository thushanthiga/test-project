from rest_framework import routers
from apps.core.views import SettingViewSet, WorkspaceViewSet
# Other views will be imported here

router = routers.DefaultRouter()
router.register(r'settings', SettingViewSet, basename='setting')
router.register(r'workspaces', WorkspaceViewSet, basename='workspace')

urlpatterns = router.urls
