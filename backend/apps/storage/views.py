from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import HardwareScan, ModelCandidate
from .serializers import HardwareScanSerializer, ModelCandidateSerializer, RecommendationSerializer
from .scanner import HardwareScanner
from .advisor import LLMAdvisor

class StorageViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['post'])
    def scan(self, request):
        scan_data = HardwareScanner.perform_scan()
        scan_obj = HardwareScan.objects.create(**scan_data)
        serializer = HardwareScanSerializer(scan_obj)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def recommendations(self, request):
        last_scan = HardwareScan.objects.order_by('-timestamp').first()
        if not last_scan:
            return Response({"error": "No scan results found. Please run a scan first."}, status=status.HTTP_400_BAD_REQUEST)
        
        hardware_info = {
            'total_ram_gb': last_scan.total_ram_gb,
            'available_disk_gb': last_scan.available_disk_gb,
            'vram_gb': last_scan.vram_gb
        }
        recommendations = LLMAdvisor.get_recommendations(hardware_info)
        serializer = RecommendationSerializer(recommendations, many=True)
        return Response(serializer.data)

class ModelCandidateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ModelCandidate.objects.all()
    serializer_class = ModelCandidateSerializer
