from rest_framework import serializers
from .models import Workspace, Setting

class WorkspaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workspace
        fields = ['id', 'name', 'description', 'is_active', 'created_at']

class SettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Setting
        fields = ['id', 'key', 'value', 'description']

class DashboardStatsSerializer(serializers.Serializer):
    total_models = serializers.IntegerField()
    downloaded_models = serializers.IntegerField()
    documents_indexed = serializers.IntegerField()
    active_agents = serializers.IntegerField()
    conversations = serializers.IntegerField()
