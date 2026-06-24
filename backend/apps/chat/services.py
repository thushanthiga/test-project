from apps.rag.search import SearchService
from apps.llm_manager.ollama_client import OllamaClient
from apps.llm_manager.adapters import OpenAIAdapter, AnthropicAdapter
from .models import Message

class ChatService:
    def __init__(self, agent):
        self.agent = agent

    def prepare_context(self, query):
        if not self.agent.rag_enabled:
            return "", []
        
        # Get top 3 relevant chunks
        results = SearchService.semantic_search(query, n_results=3)
        context_text = "\n\n".join([f"Source: {r['document_title']}\n{r['content']}" for r in results])
        return context_text, results

    def get_llm_response(self, prompt, conversation_history, context=""):
        # Combine system prompt, context, and history
        system_content = self.agent.system_prompt
        if context:
            system_content += f"\n\nContext from documents:\n{context}"
        
        full_history = [{"role": "system", "content": system_content}] + conversation_history
        full_history.append({"role": "user", "content": prompt})

        if self.agent.provider_type == 'local' and self.agent.local_model:
            client = OllamaClient()
            # For simplicity, we'll convert history back to a single prompt for Ollama generate
            # or use a more advanced Ollama chat endpoint if available.
            flattened_prompt = f"System: {system_content}\n"
            for msg in conversation_history:
                flattened_prompt += f"{msg['role'].capitalize()}: {msg['content']}\n"
            flattened_prompt += f"User: {prompt}\nAssistant:"
            
            return client.generate(self.agent.local_model.ollama_name, flattened_prompt, stream=True)
            
        elif self.agent.provider_type == 'cloud' and self.agent.cloud_key:
            provider = self.agent.cloud_key.provider
            api_key = self.agent.cloud_key.get_key()
            
            if provider == 'openai':
                adapter = OpenAIAdapter(api_key)
                return adapter.generate("gpt-4-turbo", full_history, stream=True)
            elif provider == 'anthropic':
                adapter = AnthropicAdapter(api_key)
                return adapter.generate("claude-3-sonnet-20240229", full_history, stream=True)
        
        raise ValueError("Invalid agent configuration or provider unavailable.")
