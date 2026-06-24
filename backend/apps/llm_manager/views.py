from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import APIKey, LocalModel
from .serializers import APIKeySerializer, LocalModelSerializer
from .tasks import download_ollama_model, setup_ollama_task
from .ollama_manager import OllamaManager
from .router import LLMRouter

class APIKeyViewSet(viewsets.ModelViewSet):
    queryset = APIKey.objects.all()
    serializer_class = APIKeySerializer

    @action(detail=True, methods=['post'])
    def validate_key(self, request, pk=None):
        # Placeholder for actual validation logic via cloud provider API
        return Response({"status": "valid", "message": "Key validated successfully (dummy check)."})

class LocalModelViewSet(viewsets.ModelViewSet):
    queryset = LocalModel.objects.all()
    serializer_class = LocalModelSerializer

    @action(detail=True, methods=['post'])
    def download(self, request, pk=None):
        model = self.get_object()
        download_ollama_model.delay(model.id)
        return Response({"status": "started", "message": f"Download for {model.name} initiated."})

    @action(detail=True, methods=['post'])
    def unload(self, request, pk=None):
        model = self.get_object()
        model.status = 'unloaded'
        model.save()
        return Response({"status": "unloaded", "message": f"Model {model.name} unloaded."})

    @action(detail=False, methods=['get'])
    def ollama_status(self, request):
        status = OllamaManager.get_status()
        return Response(status)

    @action(detail=False, methods=['post'])
    def setup_ollama(self, request):
        setup_ollama_task.delay()
        return Response({"status": "started", "message": "Ollama setup initiated in background."})

class LLMRouterViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['get'])
    def providers(self, request):
        router = LLMRouter()
        providers = router.get_available_providers()
        return Response(providers)
