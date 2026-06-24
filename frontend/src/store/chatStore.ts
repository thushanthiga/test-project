import { create } from 'zustand';
import { api } from '../api/client';

interface ChatState {
  agents: any[];
  conversations: any[];
  currentConversation: any | null;
  messages: any[];
  isLoading: boolean;
  isStreaming: boolean;
  
  fetchAgents: () => Promise<void>;
  fetchConversations: () => Promise<void>;
  setCurrentConversation: (conv: any) => void;
  createConversation: (agentId: string, title: string) => Promise<any>;
  sendMessage: (convId: string, prompt: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  agents: [],
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  isStreaming: false,

  fetchAgents: async () => {
    const data = await api.get('/chat/agents/');
    set({ agents: data });
  },

  fetchConversations: async () => {
    const data = await api.get('/chat/conversations/');
    set({ conversations: data });
  },

  setCurrentConversation: (conv) => {
    set({ currentConversation: conv, messages: conv.messages || [] });
  },

  createConversation: async (agentId: string, title: string) => {
    try {
      const conv = await api.post('/chat/conversations/', { agent: agentId, title });
      set(state => ({ conversations: [conv, ...state.conversations], currentConversation: conv, messages: [] }));
      return conv;
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  },

  sendMessage: async (convId, prompt) => {
    set({ isStreaming: true });
    
    const userMsg = { role: 'user', content: prompt, id: Date.now().toString() };
    set(state => ({ messages: [...state.messages, userMsg] }));

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/chat/conversations/${convId}/stream_chat/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-LOCAL-TOKEN': 'dev-local-token-123'
        },
        body: JSON.stringify({ prompt })
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      set(state => ({ 
        messages: [...state.messages, { role: 'assistant', content: '', sources: [], id: 'streaming' }]
      }));

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));
            
            set(state => ({
              messages: state.messages.map(m => {
                if (m.id !== 'streaming') return m;
                
                const updated = { ...m };
                if (data.type === 'text') {
                  updated.content += data.content;
                } else if (data.type === 'sources') {
                  updated.sources = data.content;
                }
                return updated;
              })
            }));

            if (data.type === 'done') {
              set({ isStreaming: false });
              // Optional: Replace temporary ID with real message ID from backend if provided
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat failed:', error);
      set({ isStreaming: false });
    }
  }
}));
