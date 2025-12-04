'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  message: string;
  agent?: string;
}

const agentColors: Record<string, string> = {
  sales: 'bg-blue-500',
  inventory: 'bg-green-500',
  customer: 'bg-purple-500',
  orders: 'bg-orange-500',
  default: 'bg-gray-500',
};

export function ChatMessage({ role, message, agent }: ChatMessageProps) {
  const isUser = role === 'user';
//   console.log('Rendering ChatMessage:', { role, message, agent });

  return (
    <div className={cn('flex w-full mb-4', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[80%] rounded-lg px-4 py-3', isUser ? 'bg-muted' : '')}>
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: message }}
        />
        {!isUser && agent && (
          <div className="flex items-center gap-2 mt-2">
            <span className={cn('px-2 py-1 text-xs rounded-full text-white', agentColors[agent] || agentColors.default)}>
              {agent.charAt(0).toUpperCase() + agent.slice(1)} Agent
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
