from django.db import models
from apps.core.models import BaseModel

class HardwareScan(BaseModel):
    total_ram_gb = models.FloatField()
    available_disk_gb = models.FloatField()
    vram_gb = models.FloatField(default=0.0)
    cpu_cores = models.IntegerField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Scan at {self.timestamp}: RAM={self.total_ram_gb}GB, Disk={self.available_disk_gb}GB"

class ModelCandidate(models.Model):
    name = models.CharField(max_length=255)
    min_ram_gb = models.FloatField()
    min_disk_gb = models.FloatField()
    vram_required = models.BooleanField(default=False)
    
    def __str__(self):
        return self.name
