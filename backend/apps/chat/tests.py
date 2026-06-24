import json
from django.test import TestCase, Client
from django.urls import reverse
from django.contrib.auth.models import User
from unittest.mock import patch, MagicMock
from .models import Agent, Conversation
from apps.llm_manager.models import LocalModel

class ChatIntegrationTest(TestCase):
    def setUp(self):
        self.client = Client()
        self.superuser = User.objects.create_superuser(
            username='admin',
            email='admin@test.com',
            password='password123'
        )
        self.model = LocalModel.objects.create(
            name="Test Model",
            ollama_name="llama3",
            size_gb=1.5
        )
        self.agent = Agent.objects.create(
            name="Test Agent",
            provider_type="local",
            local_model=self.model,
            system_prompt="You are a test assistant."
        )
        self.conversation = Conversation.objects.create(
            title="Test Conversation",
            agent=self.agent
        )

    def test_streaming_chat_endpoint(self):
        # Mock ChatService to avoid actual LLM calls
        with patch('apps.chat.views.ChatService') as MockChatService:
            mock_service_instance = MagicMock()
            MockChatService.return_value = mock_service_instance
            
            # Mock preparation and event stream
            mock_service_instance.prepare_context.return_value = ("context", ["source1"])
            mock_service_instance.get_llm_response.return_value = [b"Hello", b" world"]

            url = reverse('conversation-stream-chat', kwargs={'pk': self.conversation.id})
            payload = {"prompt": "Hello"}
            
            # Add internal token auth header
            headers = {'HTTP_X_LOCAL_TOKEN': 'dev-local-token-123'}
            
            response = self.client.post(
                url, 
                data=json.dumps(payload), 
                content_type='application/json',
                **headers
            )
            
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response['Content-Type'], 'text/event-stream')
            
            # Verify stream content (partial check)
            content = b"".join(response.streaming_content)
            self.assertIn(b"source1", content)
            self.assertIn(b"Hello", content)
            self.assertIn(b"world", content)
