import subprocess
import os
import time
import requests
import platform

class OllamaManager:
    @staticmethod
    def is_installed():
        try:
            subprocess.run(['ollama', '--version'], check=True, capture_output=True)
            return True
        except (subprocess.CalledProcessError, FileNotFoundError):
            return False

    @staticmethod
    def is_running():
        try:
            response = requests.get('http://localhost:11434/api/tags', timeout=2)
            return response.status_code == 200
        except:
            return False

    @classmethod
    def install(cls):
        if cls.is_installed():
            return True
        
        if platform.system() == 'Darwin':
            # Check for homebrew
            try:
                subprocess.run(['brew', '--version'], check=True, capture_output=True)
                subprocess.run(['brew', 'install', 'ollama'], check=True)
                return True
            except:
                raise Exception("Homebrew not found. Please install Homebrew or Ollama manually.")
        else:
            raise Exception(f"Unsupported platform for auto-install: {platform.system()}")

    @classmethod
    def start_service(cls):
        if cls.is_running():
            return True
        
        if not cls.is_installed():
            raise Exception("Ollama is not installed.")

        # Start ollama serve in the background
        # On macOS, we can just run it
        try:
            # We use subprocess.Popen to let it run in background
            # Redirecting output to a log file
            log_path = os.path.expanduser('~/ollama_serve.log')
            with open(log_path, 'a') as log_file:
                subprocess.Popen(['ollama', 'serve'], stdout=log_file, stderr=log_file)
            
            # Wait for it to start
            for _ in range(10):
                if cls.is_running():
                    return True
                time.sleep(2)
            return False
        except Exception as e:
            raise Exception(f"Failed to start Ollama: {str(e)}")

    @classmethod
    def get_status(cls):
        return {
            "installed": cls.is_installed(),
            "running": cls.is_running(),
            "platform": platform.system()
        }
