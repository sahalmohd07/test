import axios from 'axios';
import { AuthResponse, User, Vessel, Issue } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    return response.data;
  },
};

// Vessels API
export const vesselsApi = {
  getAll: async (): Promise<Vessel[]> => {
    const response = await api.get<Vessel[]>('/vessels');
    return response.data;
  },
  getById: async (id: number): Promise<Vessel> => {
    const response = await api.get<Vessel>(`/vessels/${id}`);
    return response.data;
  },
  create: async (vessel: Omit<Vessel, 'id'>): Promise<Vessel> => {
    const response = await api.post<Vessel>('/vessels', vessel);
    return response.data;
  },
  update: async (id: number, vessel: Partial<Vessel>): Promise<Vessel> => {
    const response = await api.put<Vessel>(`/vessels/${id}`, vessel);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/vessels/${id}`);
  },
};

// Issues API
export const issuesApi = {
  getAll: async (): Promise<Issue[]> => {
    const response = await api.get<Issue[]>('/issues');
    return response.data;
  },
  getById: async (id: number): Promise<Issue> => {
    const response = await api.get<Issue>(`/issues/${id}`);
    return response.data;
  },
  getByVessel: async (vesselId: number): Promise<Issue[]> => {
    const response = await api.get<Issue[]>(`/issues/vessel/${vesselId}`);
    return response.data;
  },
  create: async (issue: Omit<Issue, 'id' | 'createdAt' | 'status'>): Promise<Issue> => {
    const response = await api.post<Issue>('/issues', issue);
    return response.data;
  },
  update: async (id: number, issue: Partial<Issue>): Promise<Issue> => {
    const response = await api.put<Issue>(`/issues/${id}`, issue);
    return response.data;
  },
};

// Maintenance API
export const maintenanceApi = {
  scan: async () => {
    const response = await api.post('/maintenance/scan');
    return response.data;
  },
};

export default api;
