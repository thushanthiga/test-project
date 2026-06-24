from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('apps.core.api_router')),
    path('api/v1/core/', include('apps.core.urls')),
    path('api/v1/storage/', include('apps.storage.urls')),
    path('api/v1/llm/', include('apps.llm_manager.urls')),
    path('api/v1/rag/', include('apps.rag.urls')),
    path('api/v1/chat/', include('apps.chat.urls')),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
