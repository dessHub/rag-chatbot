import { create } from 'zustand';
import { ChatMessage, SessionHistory } from './api';

interface ChatStore {
  currentSessionId: string | null;
  messages: ChatMessage[];
  sessions: SessionHistory[];
  isLoading: boolean;
  
  setCurrentSessionId: (id: string | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setSessions: (sessions: SessionHistory[]) => void;
  updateSessionTitle: (sessionId: string, title: string) => void;
  setIsLoading: (loading: boolean) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  currentSessionId: null,
  messages: [],
  sessions: [],
  isLoading: false,

  setCurrentSessionId: (id) => set({ currentSessionId: id }),
  
  setMessages: (messages) => set({ messages }),
  
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  setSessions: (sessions) => set({ sessions }),
  
  updateSessionTitle: (sessionId, title) =>
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.session_id === sessionId ? { ...session, title } : session
      ),
    })),

  setIsLoading: (loading) => set({ isLoading: loading }),
  
  clearChat: () =>
    set({
      currentSessionId: null,
      messages: [],
    }),
}));
