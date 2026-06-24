from django.test import TestCase
from unittest.mock import patch, MagicMock
from .router import LLMRouter
from .models import APIKey, LocalModel

class LLMRouterTest(TestCase):
    def setUp(self):
        # Create a mock local model
        self.local_model = LocalModel.objects.create(
            name="Llama 3",
            ollama_name="llama3",
            size_gb=4.5,
            status="loaded"
        )
        # Create a mock API key
        self.api_key = APIKey.objects.create(
            provider="openai",
            label="gpt-4",
            is_active=True
        )
        self.api_key.set_key("sk-test-123")
        self.api_key.save()

    @patch('apps.llm_manager.router.OllamaClient')
    def test_get_available_providers(self, MockOllamaClass):
        mock_ollama = MockOllamaClass.return_value
        mock_ollama.check_connection.return_value = True
        
        router = LLMRouter()
        providers = router.get_available_providers()
        
        provider_ids = [p['id'] for p in providers]
        self.assertIn(f"local:{self.local_model.ollama_name}", provider_ids)
        self.assertIn(f"cloud:openai:{self.api_key.id}", provider_ids)

    @patch('apps.llm_manager.router.OllamaClient')
    def test_route_query_local(self, MockOllamaClass):
        mock_ollama = MockOllamaClass.return_value
        router = LLMRouter()
        provider_id = f"local:{self.local_model.ollama_name}"
        
        router.route_query(provider_id, "Hello")
        
        mock_ollama.generate.assert_called_once_with(
            self.local_model.ollama_name, "Hello", stream=False
        )

    @patch('apps.llm_manager.router.OllamaClient')
    @patch('apps.llm_manager.adapters.OpenAIAdapter')
    def test_route_query_cloud_openai(self, MockOpenAI, MockOllamaClass):
        mock_adapter = MockOpenAI.return_value
        router = LLMRouter()
        provider_id = f"cloud:openai:{self.api_key.id}"
        
        router.route_query(provider_id, "Hello")
        
        mock_adapter.generate.assert_called_once()
        args, kwargs = mock_adapter.generate.call_args
        self.assertEqual(kwargs['model'], "gpt-4")
from .encryption import EncryptionService

class EncryptionServiceTest(TestCase):
    def test_encrypt_decrypt(self):
        plain_text = "secret-api-key-123"
        encrypted = EncryptionService.encrypt(plain_text)
        self.assertNotEqual(plain_text, encrypted)
        
        decrypted = EncryptionService.decrypt(encrypted)
        self.assertEqual(plain_text, decrypted)

    def test_encrypt_none(self):
        self.assertIsNone(EncryptionService.encrypt(None))
        self.assertIsNone(EncryptionService.decrypt(None))

    def test_decrypt_invalid(self):
        self.assertIsNone(EncryptionService.decrypt("invalid-encrypted-text"))
