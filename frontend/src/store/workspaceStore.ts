import { create } from 'zustand';
import { api } from '../api/client';

interface Workspace {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  isLoading: boolean;
  fetchWorkspaces: () => Promise<void>;
  setCurrentWorkspace: (workspace: Workspace) => void;
  createWorkspace: (name: string, description: string) => Promise<Workspace>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  isLoading: false,

  fetchWorkspaces: async () => {
    set({ isLoading: true });
    try {
      const data = await api.get('/core/workspaces/');
      set({ workspaces: data });
      
      const savedWsId = localStorage.getItem('active_workspace_id');
      if (savedWsId) {
        const savedWs = data.find((ws: Workspace) => ws.id === savedWsId);
        if (savedWs) {
          set({ currentWorkspace: savedWs });
        } else if (data.length > 0) {
          set({ currentWorkspace: data[0] });
        }
      } else if (data.length > 0) {
        set({ currentWorkspace: data[0] });
      }
    } catch (error) {
      console.error('Failed to fetch workspaces:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  setCurrentWorkspace: (workspace) => {
    set({ currentWorkspace: workspace });
    // Potential side effect: refresh other stores based on workspace ID
    localStorage.setItem('active_workspace_id', workspace.id);
  },

  createWorkspace: async (name, description) => {
    try {
      const newWs = await api.post('/core/workspaces/', { name, description });
      set(state => ({ workspaces: [...state.workspaces, newWs] }));
      return newWs;
    } catch (error) {
      console.error('Failed to create workspace:', error);
      throw error;
    }
  },
}));
