from django.db import models
from apps.core.models import BaseModel, Workspace

class Document(BaseModel):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='documents', null=True, blank=True)
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='documents/')
    file_type = models.CharField(max_length=50)
    file_size = models.IntegerField()
    processed = models.BooleanField(default=False)
    
    def __str__(self):
        return self.title

class DocumentChunk(BaseModel):
    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='chunks')
    content = models.TextField()
    embedding = models.JSONField(null=True, blank=True) # Storing as list for now, can be optimized later
    index = models.IntegerField()

    def __str__(self):
        return f"Chunk {self.index} of {self.document.title}"
