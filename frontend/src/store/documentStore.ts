import { create } from 'zustand';
import { api } from '../api/client';

interface DocumentState {
  documents: any[];
  isLoading: boolean;
  isUploading: boolean;
  fetchDocuments: () => Promise<void>;
  uploadDocument: (file: File) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  isLoading: false,
  isUploading: false,

  fetchDocuments: async () => {
    set({ isLoading: true });
    try {
      const data = await api.get('/rag/documents/');
      set({ documents: data });
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  uploadDocument: async (file: File) => {
    set({ isUploading: true });
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', file.name);
      
      await api.post('/rag/documents/', formData);
      
      await get().fetchDocuments();
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      set({ isUploading: false });
    }
  },

  deleteDocument: async (id: string) => {
    try {
      await api.delete(`/rag/documents/${id}/`);
      await get().fetchDocuments();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  },
}));
