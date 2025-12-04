'use client';

import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { MessageSquare, Edit2, Sparkles } from 'lucide-react';
import { SessionHistory } from '@/lib/api';
import { cn } from '@/lib/utils';

interface SessionSidebarProps {
  sessions: SessionHistory[];
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewChat: () => void;
  onUpdateTitle: (sessionId: string, title: string) => void;
  onGenerateTitle: (sessionId: string) => void;
}

export function SessionSidebar({
  sessions,
  currentSessionId,
  onSessionSelect,
  onNewChat,
  onUpdateTitle,
  onGenerateTitle,
}: SessionSidebarProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState('');

  const startEdit = (session: SessionHistory) => {
    setEditingId(session.session_id);
    setEditTitle(session.title);
  };

  const saveEdit = (sessionId: string) => {
    if (editTitle.trim()) {
      onUpdateTitle(sessionId, editTitle.trim());
    }
    setEditingId(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full bg-muted/50">
      <div className="p-4">
        <Button onClick={onNewChat} className="w-full bg-slate-200 text-black" size="lg">
          <MessageSquare className="mr-2 h-4 w-4" />
          New Chat
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1 py-2">
          {sessions.map((session) => (
            <div
              key={session.session_id}
              className={cn(
                'group relative rounded-lg p-3 hover:bg-accent cursor-pointer transition-colors',
                currentSessionId === session.session_id && 'bg-accent'
              )}
              onClick={() => onSessionSelect(session.session_id)}
            >
              {editingId === session.session_id ? (
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(session.session_id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 bg-background border border-input rounded px-2 py-1 text-sm"
                    autoFocus
                  />
                  <Button size="sm" onClick={() => saveEdit(session.session_id)}>
                    Save
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{session.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {session.message_count} messages • {formatDate(session.last_updated)}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(session);
                        }}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          onGenerateTitle(session.session_id);
                        }}
                      >
                        <Sparkles className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
