'use client';

import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '@/contexts/auth-context';
import { chatApi, ChatMessage as ChatMessageType } from '@/lib/api';
import { useChatStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import ProtectedRoute from '@/components/protected-route';
import { ChatMessage } from '@/components/chat/chat-message';
import { ChatInput } from '@/components/chat/chat-input';
import { SessionSidebar } from '@/components/chat/session-sidebar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Menu, Moon, Sun, LogOut, Download, Copy } from 'lucide-react';
import { useTheme } from 'next-themes';

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <ChatPageContent />
    </ProtectedRoute>
  );
}

function ChatPageContent() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    currentSessionId,
    messages,
    sessions,
    isLoading,
    setCurrentSessionId,
    setMessages,
    addMessage,
    setSessions,
    updateSessionTitle,
    setIsLoading,
    clearChat,
  } = useChatStore();

  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const loadHistory = React.useCallback(async () => {
    try {
      const history = await chatApi.getHistory();
      setSessions(history.sessions);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, [setSessions]);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    // Generate session ID if new chat
    const sessionId = currentSessionId || uuidv4();
    if (!currentSessionId) {
      setCurrentSessionId(sessionId);
    }

    // Add user message
    const userMessage: ChatMessageType = {
      role: 'user',
      message: message,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);

    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage({
        message,
        session_id: sessionId,
      });

      // Add bot response
      const botMessage: ChatMessageType = {
        role: 'assistant',
        message: response.message,
        agent: response.agent,
        timestamp: new Date().toISOString(),
      };
      addMessage(botMessage);

      // Reload history to update session list
      await loadHistory();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    clearChat();
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleSessionSelect = async (sessionId: string) => {
    try {
        console.log("Selected session ID:", sessionId);
      setCurrentSessionId(sessionId);
      const session = sessions.find((s) => s.session_id === sessionId);
      console.log("Session found:", session);
      if (session?.chats) {
        setMessages(session.chats);
      } else {
        // Load messages for this session (assuming they're stored)
        setMessages([]);
      }
      if (isMobile) {
        setSidebarOpen(false);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load session.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateTitle = async (sessionId: string, title: string) => {
    try {
      await chatApi.updateSessionTitle(sessionId, title);
      updateSessionTitle(sessionId, title);
      toast({
        title: 'Success',
        description: 'Session title updated.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update title.',
        variant: 'destructive',
      });
    }
  };

  const handleGenerateTitle = async (sessionId: string) => {
    try {
      const result = await chatApi.generateTitle(sessionId, true);
      updateSessionTitle(sessionId, result.title);
      toast({
        title: 'Success',
        description: 'Title generated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate title.',
        variant: 'destructive',
      });
    }
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    if (!currentSessionId) {
      toast({
        title: 'Error',
        description: 'No active session to export.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const blob = await chatApi.exportReport(currentSessionId, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-export-${currentSessionId}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: 'Success',
        description: `Chat exported as ${format.toUpperCase()}.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export chat.',
        variant: 'destructive',
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: 'Message copied to clipboard.',
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed lg:relative lg:translate-x-0 z-20 w-[300px] h-full transition-transform duration-300 ease-in-out border-r`}
      >
        <SessionSidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          onUpdateTitle={handleUpdateTitle}
          onGenerateTitle={handleGenerateTitle}
        />
      </div>

      {/* Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-10"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">RAG Chatbot</h1>
          </div>

          <div className="flex items-center gap-2">
            {currentSessionId && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleExport('pdf')}
                  title="Export as PDF"
                >
                  <Download className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleExport('xlsx')}
                  title="Export as Excel"
                >
                  <Download className="h-5 w-5" />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Messages area */}
        <ScrollArea className="flex-1">
          <div className="container max-w-4xl mx-auto p-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-20">
                <h2 className="text-2xl font-bold">Welcome to RAG Chatbot</h2>
                <p className="text-muted-foreground max-w-md">
                  Ask questions about your business data. Try asking about sales, inventory, customers, or orders.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-8">
                  <Button
                    variant="outline"
                    className="text-left justify-start"
                    onClick={() => handleSendMessage("Show me today's sales")}
                  >
                    Show me today&apos;s sales
                  </Button>
                  <Button
                    variant="outline"
                    className="text-left justify-start"
                    onClick={() => handleSendMessage('How many cylinders in Nairobi?')}
                  >
                    How many cylinders in Nairobi?
                  </Button>
                  <Button
                    variant="outline"
                    className="text-left justify-start"
                    onClick={() => handleSendMessage('List orders from last week')}
                  >
                    List orders from last week
                  </Button>
                  <Button
                    variant="outline"
                    className="text-left justify-start"
                    onClick={() => handleSendMessage('Who are our top customers?')}
                  >
                    Who are our top customers?
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div key={idx} className="relative group">
                    <ChatMessage
                      role={msg.role}
                      message={msg.message}
                      agent={msg.agent}
                    />
                    {msg.role === 'assistant' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => copyToClipboard(msg.message)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-muted rounded-lg px-4 py-3">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </ScrollArea>

        {/* Input area */}
        <div className="border-t p-4">
          <div className="container max-w-4xl mx-auto">
            <ChatInput onSend={handleSendMessage} disabled={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}
