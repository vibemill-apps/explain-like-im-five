import React from 'react';
import type { Message } from '@/lib/data';

interface ChatMessageProps {
  message: Message;
  accentColor: string;
  avatar: string;
  onCopy?: (content: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, accentColor, avatar, onCopy }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex items-end gap-2 max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar for assistant only */}
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm mb-1">
            {avatar}
          </div>
        )}
        <div
          className={`relative px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'rounded-br-md text-white'
              : 'rounded-bl-md bg-gray-100 text-gray-800'
          }`}
          style={isUser ? { backgroundColor: accentColor } : undefined}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
          {/* Copy button on assistant messages */}
          {!isUser && onCopy && (
            <button
              onClick={() => onCopy(message.content)}
              className="absolute -bottom-5 right-0 text-xs text-gray-400 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100"
              title="Copy message"
            >
              📋
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
