from rest_framework import viewsets, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.storage.models import ModelCandidate
from apps.llm_manager.models import LocalModel
from apps.rag.models import Document
from apps.chat.models import Agent, Conversation
from .models import Workspace, Setting
from .serializers import DashboardStatsSerializer, WorkspaceSerializer, SettingSerializer

class SettingViewSet(viewsets.ModelViewSet):
    queryset = Setting.objects.all()
    serializer_class = SettingSerializer
    permission_classes = [permissions.IsAuthenticated]

class WorkspaceViewSet(viewsets.ModelViewSet):
    queryset = Workspace.objects.all()
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]

class DashboardStatsView(APIView):
    def get(self, request):
        stats = {
            "total_models": ModelCandidate.objects.count(),
            "downloaded_models": LocalModel.objects.count(),
            "documents_indexed": Document.objects.filter(processed=True).count(),
            "active_agents": Agent.objects.count(),
            "conversations": Conversation.objects.count(),
        }
        return Response(stats)
