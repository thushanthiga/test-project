from django.db import models
from apps.core.models import BaseModel
from .encryption import EncryptionService

class APIKey(BaseModel):
    PROVIDER_CHOICES = [
        ('openai', 'OpenAI'),
        ('anthropic', 'Anthropic'),
        ('cohere', 'Cohere'),
        ('custom', 'Custom (OpenAI Compatible)'),
    ]

    provider = models.CharField(max_length=50, choices=PROVIDER_CHOICES)
    label = models.CharField(max_length=100)
    encrypted_key = models.TextField()
    is_active = models.BooleanField(default=True)

    def set_key(self, raw_key):
        self.encrypted_key = EncryptionService.encrypt(raw_key)

    def get_key(self):
        return EncryptionService.decrypt(self.encrypted_key)

    def __str__(self):
        return f"{self.label} ({self.provider})"

class LocalModel(BaseModel):
    STATUS_CHOICES = [
        ('downloading', 'Downloading'),
        ('unloaded', 'Unloaded'),
        ('loaded', 'Loaded'),
        ('error', 'Error'),
    ]

    name = models.CharField(max_length=255)
    ollama_name = models.CharField(max_length=255)
    size_gb = models.FloatField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='unloaded')
    local_path = models.CharField(max_length=512, blank=True)
    last_used = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.name
