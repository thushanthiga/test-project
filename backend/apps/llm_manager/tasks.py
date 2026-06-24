import json
from celery import shared_task
from .ollama_client import OllamaClient
from .ollama_manager import OllamaManager
from .models import LocalModel

@shared_task(bind=True)
def download_ollama_model(self, model_db_id):
    try:
        model = LocalModel.objects.get(id=model_db_id)
        client = OllamaClient()
        
        model.status = 'downloading'
        model.save()
        
        response = client.pull_model(model.ollama_name)
        
        for line in response.iter_lines():
            if line:
                status = json.loads(line)
                # You could send progress updates to a websocket here using self.update_state
                # or updating a field in the model for the frontend to poll.
                pass
                
        model.status = 'unloaded' # Downloaded but not yet in RAM
        model.save()
        return f"Successfully downloaded {model.name}"
        
    except Exception as e:
        if 'model' in locals():
            model.status = 'error'
            model.save()
        return str(e)
@shared_task
def setup_ollama_task():
    try:
        OllamaManager.install()
        OllamaManager.start_service()
        return "Ollama setup complete and service started."
    except Exception as e:
        return f"Ollama setup failed: {str(e)}"
