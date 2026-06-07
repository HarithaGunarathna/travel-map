import { create } from 'zustand';
import { AxiosError } from 'axios';
import api from '../lib/axios';
import type { TravelMap } from '../types/map';

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    return err.response?.data?.error ?? err.message ?? fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

interface CreateMapInput {
  name: string;
  description?: string;
}

interface MapsState {
  maps: TravelMap[];
  loading: boolean;
  error: string | null;
  fetchMaps: () => Promise<void>;
  createMap: (input: CreateMapInput) => Promise<TravelMap>;
  deleteMap: (id: string) => Promise<void>;
}

export const useMapsStore = create<MapsState>((set) => ({
  maps: [],
  loading: false,
  error: null,

  fetchMaps: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get<{ maps: TravelMap[] }>('/api/maps');
      set({ maps: data.maps, loading: false });
    } catch (err) {
      set({ error: errorMessage(err, 'Failed to load maps'), loading: false });
    }
  },

  createMap: async (input) => {
    const { data } = await api.post<{ map: TravelMap }>('/api/maps', input);
    set((state) => ({ maps: [data.map, ...state.maps] }));
    return data.map;
  },

  deleteMap: async (id) => {
    await api.delete(`/api/maps/${id}`);
    set((state) => ({ maps: state.maps.filter((m) => m.id !== id) }));
  },
}));
