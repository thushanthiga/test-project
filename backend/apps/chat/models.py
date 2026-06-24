from django.db import models
from apps.core.models import BaseModel, Workspace
from apps.llm_manager.models import LocalModel, APIKey

class Agent(BaseModel):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='agents', null=True, blank=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    system_prompt = models.TextField(default="You are a helpful AI assistant.")
    
    # Provider configuration
    provider_type = models.CharField(max_length=20, choices=[('local', 'Local'), ('cloud', 'Cloud')])
    local_model = models.ForeignKey(LocalModel, on_delete=models.SET_NULL, null=True, blank=True)
    cloud_key = models.ForeignKey(APIKey, on_delete=models.SET_NULL, null=True, blank=True)
    
    # RAG Settings
    rag_enabled = models.BooleanField(default=False)
    
    def __str__(self):
        return self.name

class Conversation(BaseModel):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='conversations', null=True, blank=True)
    title = models.CharField(max_length=255, default="New Chat")
    agent = models.ForeignKey(Agent, on_delete=models.CASCADE, related_name='conversations')
    
    def __str__(self):
        return self.title

class Message(BaseModel):
    ROLE_CHOICES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
        ('system', 'System'),
    ]

    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    sources = models.JSONField(null=True, blank=True) # For RAG citations
    
    def __str__(self):
        return f"{self.role}: {self.content[:50]}"
