import requests

class OllamaClient:
    def __init__(self, base_url='http://localhost:11434'):
        self.base_url = base_url

    def list_local_models(self):
        try:
            response = requests.get(f"{self.base_url}/api/tags")
            if response.status_code == 200:
                return response.json().get('models', [])
            return []
        except requests.exceptions.ConnectionError:
            return None # Ollama not running

    def pull_model(self, model_name):
        # This is a long-running streaming request in internal Ollama API
        # but for this wrapper we'll expose the endpoint
        return requests.post(f"{self.base_url}/api/pull", json={'name': model_name}, stream=True)

    def generate(self, model, prompt, stream=False, options=None):
        payload = {
            'model': model,
            'prompt': prompt,
            'stream': stream,
        }
        if options:
            payload['options'] = options
            
        return requests.post(f"{self.base_url}/api/generate", json=payload, stream=stream)


    def check_connection(self):
        try:
            response = requests.get(self.base_url)
            return response.status_code == 200
        except:
            return False

if __name__ == "__main__":
    client = OllamaClient()
    print("--- Ollama Client Test ---")
    if client.check_connection():
        print(f"✅ Connected to Ollama at {client.base_url}")
        models = client.list_local_models()
        if models:
            print(f"Found {len(models)} local models:")
            for m in models:
                print(f" - {m.get('name')}")
        else:
            print("No local models found. Use 'ollama pull <model>' to download one.")
    else:
        print(f"❌ Could not connect to Ollama at {client.base_url}")
        print("Please ensure Ollama is installed and running (https://ollama.com).")
