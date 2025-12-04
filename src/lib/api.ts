import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add user_id header
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const userId = localStorage.getItem('user_id');
      if (userId && config.headers) {
        config.headers['user_id'] = userId;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Redirect to login on 401
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user_id');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// API Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user_id: string;
  token?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  message: string;
  agent?: string;
  timestamp?: string;
}

export interface ChatRequest {
  message: string;
  session_id: string;
}

export interface ChatResponse {
  message: string;
  agent: string;
  session_id: string;
  tool_calls?: any[];
  intent?: string;
}

export interface SessionHistory {
  session_id: string;
  title: string;
  message_count: number;
  last_updated: string;
  chats?: ChatMessage[];
}

export interface HistoryResponse {
  sessions: SessionHistory[];
  total: number;
  page: number;
  limit: number;
}

// Auth API
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  validate: async (): Promise<boolean> => {
    try {
      await apiClient.get('/auth/validate');
      return true;
    } catch {
      return false;
    }
  },
};

// Chat API
export const chatApi = {
  sendMessage: async (data: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post('/chat', data);
    return response.data;
  },

  getHistory: async (page = 1, limit = 20, useLlmTitles = false): Promise<HistoryResponse> => {
    const response = await apiClient.get('/history', {
      params: { page, limit, use_llm_titles: useLlmTitles },
    });
    return response.data;
  },

  updateSessionTitle: async (sessionId: string, title: string): Promise<void> => {
    await apiClient.put(`/session/${sessionId}/title`, { title });
  },

  generateTitle: async (sessionId: string, useLlm = true): Promise<{ title: string }> => {
    const response = await apiClient.post(`/session/${sessionId}/generate-title`, null, {
      params: { use_llm: useLlm },
    });
    return response.data;
  },

  exportReport: async (sessionId: string, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get(`/report/${sessionId}`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};
