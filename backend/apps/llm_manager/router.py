from .ollama_client import OllamaClient
from .models import APIKey, LocalModel

class LLMRouter:
    def __init__(self):
        self.ollama = OllamaClient()

    def get_available_providers(self):
        providers = []
        
        # Check local Ollama
        if self.ollama.check_connection():
            local_models = LocalModel.objects.filter(status='loaded')
            for m in local_models:
                providers.append({
                    'id': f"local:{m.ollama_name}",
                    'name': f"Local: {m.name}",
                    'type': 'local'
                })
        
        # Check Cloud APIs
        api_keys = APIKey.objects.filter(is_active=True)
        for key in api_keys:
            providers.append({
                'id': f"cloud:{key.provider}:{key.id}",
                'name': f"Cloud: {key.label}",
                'type': 'cloud',
                'provider': key.provider
            })
            
        return providers

    def route_query(self, provider_id, prompt, stream=False):
        """
        Routes the query to the appropriate provider (local or cloud).
        provider_id format: 'local:<model_name>' or 'cloud:<provider>:<id>'
        """
        if provider_id.startswith('local:'):
            model_name = provider_id.split(':', 1)[1]
            return self.ollama.generate(model_name, prompt, stream=stream)
        
        elif provider_id.startswith('cloud:'):
            parts = provider_id.split(':')
            if len(parts) < 3:
                raise ValueError(f"Invalid cloud provider ID: {provider_id}")
            
            provider = parts[1]
            key_id = parts[2]
            
            from .models import APIKey
            from .adapters import OpenAIAdapter, AnthropicAdapter
            
            key_obj = APIKey.objects.get(id=key_id, is_active=True)
            raw_key = key_obj.get_key()
            
            # Format messages for cloud adapters (typically expect list of dicts)
            messages = [{"role": "user", "content": prompt}]
            
            if provider == 'openai':
                adapter = OpenAIAdapter(api_key=raw_key)
                return adapter.generate(model=key_obj.label, messages=messages, stream=stream)
            elif provider == 'anthropic':
                adapter = AnthropicAdapter(api_key=raw_key)
                return adapter.generate(model=key_obj.label, messages=messages, stream=stream)
            else:
                raise ValueError(f"Unsupported cloud provider: {provider}")
        
        else:
            raise ValueError(f"Unknown provider scheme: {provider_id}")
