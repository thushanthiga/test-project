import { create } from 'zustand';
import { api } from '../api/client';

interface LLMState {
  localModels: any[];
  isLoading: boolean;
  ollamaStatus: { installed: boolean; running: boolean } | null;
  isLoadingOllama: boolean;
  fetchLocalModels: () => Promise<void>;
  downloadModel: (modelId: string) => Promise<void>;
  unloadModel: (modelId: string) => Promise<void>;
  checkOllamaStatus: () => Promise<void>;
  setupOllama: () => Promise<void>;
}

export const useLLMStore = create<LLMState>((set, get) => ({
  localModels: [],
  isLoading: false,
  ollamaStatus: null,
  isLoadingOllama: false,

  fetchLocalModels: async () => {
    set({ isLoading: true });
    try {
      const models = await api.get('/llm/local-models/');
      set({ localModels: models });
    } catch (error) {
      console.error('Failed to fetch models:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  downloadModel: async (modelId: string) => {
    try {
      await api.post(`/llm/local-models/${modelId}/download/`, {});
      await get().fetchLocalModels();
    } catch (error) {
      console.error('Download failed:', error);
    }
  },

  unloadModel: async (modelId: string) => {
    try {
      await api.post(`/llm/local-models/${modelId}/unload/`, {});
      await get().fetchLocalModels();
    } catch (error) {
      console.error('Unload failed:', error);
    }
  },
  checkOllamaStatus: async () => {
    try {
      const status = await api.get('/llm/local-models/ollama_status/');
      set({ ollamaStatus: status });
    } catch (error) {
      console.error('Failed to check Ollama status:', error);
    }
  },

  setupOllama: async () => {
    set({ isLoadingOllama: true });
    try {
      await api.post('/llm/local-models/setup_ollama/', {});
      // Polling or waiting could be handled here or by components
    } catch (error) {
      console.error('Setup failed:', error);
    } finally {
      set({ isLoadingOllama: false });
    }
  },
}));
