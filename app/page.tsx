"use client";

import React, { useState, useEffect, useRef } from 'react';
import { SYSTEM_PROMPT, STARTER_MESSAGE, CHAT_CONFIG, SUGGESTED_PROMPTS } from '@/lib/data';
import type { Message } from '@/lib/data';
import ChatMessage from '@/lib/components/ChatMessage';
import TypingIndicator from '@/lib/components/TypingIndicator';
import { generateId, copyToClipboard } from '@/lib/utils';

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([STARTER_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPuterReady, setPuterReady] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load Puter.js
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://js.puter.com/v2/';
    script.onload = () => setPuterReady(true);
    script.onerror = () => setPuterReady(false);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Focus input after loading
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading]);

  async function handleSend(userMessage: string) {
    if (!userMessage.trim() || isLoading) return;
    setShowPrompts(false);

    const newUserMessage: Message = {
      id: generateId(),
      role: 'user',
      content: userMessage.trim(),
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newUserMessage]);
    setInput('');
    setIsLoading(true);

    try {
      let replyContent = '';

      if (isPuterReady && (window as any).puter?.ai?.chat) {
        // Build history
        const history = messages
          .filter((m) => m.id !== 'starter')
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
          .join('\n');
        const fullPrompt = `${SYSTEM_PROMPT}\n\nConversation so far:\n${history}\n\nUser: ${userMessage.trim()}\nAssistant:`;
        const response = await (window as any).puter.ai.chat(fullPrompt);
        replyContent = response?.content || response || '';
      } else {
        // Fallback to LLM7.io
        const res = await fetch('https://api.llm7.io/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              ...messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
              { role: 'user', content: userMessage.trim() },
            ],
          }),
        });
        const data = await res.json();
        replyContent = data.choices?.[0]?.message?.content || '';
      }

      if (!replyContent) {
        throw new Error('Empty reply');
      }

      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: replyContent,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: "Sorry, something went wrong. Try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  }

  function handleClearChat() {
    setMessages([STARTER_MESSAGE]);
    setShowPrompts(true);
  }

  function handleRegenerateLast() {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      // Remove last assistant message if exists
      setMessages((prev) => {
        const newMsgs = [...prev];
        if (newMsgs[newMsgs.length - 1].role === 'assistant' && newMsgs[newMsgs.length - 1].id !== 'starter') {
          newMsgs.pop();
        }
        return newMsgs;
      });
      handleSend(lastUserMsg.content);
    }
  }

  async function handleCopy(content: string) {
    await copyToClipboard(content);
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-xl">
            {CHAT_CONFIG.avatar}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{CHAT_CONFIG.title}</h1>
            <p className="text-xs text-gray-500">{CHAT_CONFIG.subtitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRegenerateLast}
            disabled={isLoading || messages.filter((m) => m.role === 'user').length === 0}
            className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            🔄 Regenerate
          </button>
          <button
            onClick={handleClearChat}
            className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕ Clear
          </button>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            accentColor={CHAT_CONFIG.accentColor}
            avatar={CHAT_CONFIG.avatar}
            onCopy={handleCopy}
          />
        ))}
        {isLoading && <TypingIndicator />}

        {/* Suggested prompts (when no user messages yet) */}
        {showPrompts && messages.length === 1 && (
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="px-3 py-1.5 text-sm text-indigo-700 bg-indigo-50 rounded-xl border border-indigo-200 hover:bg-indigo-100 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="border-t border-gray-200 px-4 py-3 bg-white shrink-0">
        <div className="flex items-center gap-2 max-w-2xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={CHAT_CONFIG.placeholder}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent disabled:opacity-50"
          />
          <button
            onClick={() => handleSend(input)}
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 flex items-center justify-center rounded-full text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: CHAT_CONFIG.accentColor }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
// tweak
