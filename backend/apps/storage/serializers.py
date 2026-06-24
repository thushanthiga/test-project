from rest_framework import serializers
from .models import HardwareScan, ModelCandidate

class HardwareScanSerializer(serializers.ModelSerializer):
    class Meta:
        model = HardwareScan
        fields = '__all__'

class ModelCandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelCandidate
        fields = '__all__'

class RecommendationSerializer(serializers.Serializer):
    model_name = serializers.CharField()
    min_ram = serializers.FloatField()
    min_disk = serializers.FloatField()
    compatible = serializers.BooleanField()
    status = serializers.CharField()
