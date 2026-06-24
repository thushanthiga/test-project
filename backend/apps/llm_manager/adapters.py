import requests

class CloudAdapter:
    def __init__(self, api_key):
        self.api_key = api_key

class OpenAIAdapter(CloudAdapter):
    def generate(self, model, messages, stream=False):
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        data = {
            "model": model,
            "messages": messages,
            "stream": stream
        }
        return requests.post(url, headers=headers, json=data, stream=stream)

class AnthropicAdapter(CloudAdapter):
    def generate(self, model, messages, stream=False):
        url = "https://api.anthropic.com/v1/messages"
        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01"
        }
        
        # Anthropic expects a separate system parameter
        system_msg = next((m['content'] for m in messages if m['role'] == 'system'), "")
        user_messages = [m for m in messages if m['role'] != 'system']
        
        data = {
            "model": model,
            "system": system_msg,
            "messages": user_messages,
            "max_tokens": 1024,
            "stream": stream
        }
        return requests.post(url, headers=headers, json=data, stream=stream)
