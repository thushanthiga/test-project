import { create } from 'zustand';
import { api } from '../api/client';

interface StorageState {
  scanResult: any | null;
  recommendations: any[];
  isScanning: boolean;
  isLoadingRecommendations: boolean;
  runScan: () => Promise<void>;
  fetchRecommendations: () => Promise<void>;
}

export const useStorageStore = create<StorageState>((set) => ({
  scanResult: null,
  recommendations: [],
  isScanning: false,
  isLoadingRecommendations: false,

  runScan: async () => {
    set({ isScanning: true });
    try {
      const result = await api.post('/storage/management/scan/', {});
      set({ scanResult: result });
      // Automatically refresh recommendations after a scan
      const recommendations = await api.get('/storage/management/recommendations/');
      set({ recommendations });
    } catch (error) {
      console.error('Scan failed:', error);
    } finally {
      set({ isScanning: false });
    }
  },

  fetchRecommendations: async () => {
    set({ isLoadingRecommendations: true });
    try {
      const recommendations = await api.get('/storage/management/recommendations/');
      set({ recommendations });
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      set({ isLoadingRecommendations: false });
    }
  },
}));
