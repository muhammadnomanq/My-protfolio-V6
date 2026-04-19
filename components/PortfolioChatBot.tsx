'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const SUGGESTIONS = [
  'What services does Muhammad offer?',
  'Tell me about his automation projects',
  'What tech stack does he use?',
  'How can I hire him?',
];

export default function PortfolioChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm Muhammad's AI assistant. I can tell you about his skills, projects, and how he can help your business. What would you like to know?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Show unread badge after 4s if not opened
  useEffect(() => {
    const t = setTimeout(() => {
      if (!open) setHasUnread(true);
    }, 4000);
    return () => clearTimeout(t);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const send = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    setInput('');
    const userMsg: Message = { role: 'user', content };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/portfolio-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.reply || "Sorry, I couldn't get a response. Try the Contact form!";
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "Oops — something went wrong. Please use the Contact section to reach Muhammad directly." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open portfolio assistant"
        className={cn(
          'fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-glow transition-all duration-300',
          'bg-accent text-black hover:scale-110 active:scale-95',
          open && 'rotate-[360deg]'
        )}
      >
        {open ? <ChevronDown size={22} /> : <MessageCircle size={22} />}
        {!open && hasUnread && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-[#0a0a0a] animate-pulse" />
        )}
      </button>

      {/* Chat panel */}
      <div
        className={cn(
          'fixed z-40 transition-all duration-500 ease-out',
          // Positioning: right side, slides in from right
          'bottom-24 right-6',
          // On mobile: near full width; on desktop: 400px wide
          'w-[calc(100vw-3rem)] sm:w-[400px]',
          // Slide + fade animation
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-8 pointer-events-none'
        )}
        style={{ maxHeight: '70vh' }}
      >
        <div className="flex flex-col h-full rounded-2xl border border-ink-line bg-bg-card shadow-card overflow-hidden" style={{ maxHeight: '70vh' }}>
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-ink-line bg-bg-soft/60 backdrop-blur shrink-0">
            <div className="w-9 h-9 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
              <Bot size={18} />
            </div>
            <div>
              <div className="text-sm font-medium text-ink">Muhammad's AI Assistant</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-ink-muted">Online · Replies instantly</span>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="ml-auto text-ink-muted hover:text-ink p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  'flex gap-2 max-w-full',
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0 mt-0.5">
                    <Bot size={13} />
                  </div>
                )}
                <div
                  className={cn(
                    'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed max-w-[85%]',
                    m.role === 'user'
                      ? 'bg-accent text-black rounded-br-sm'
                      : 'bg-bg-soft border border-ink-line text-ink rounded-bl-sm'
                  )}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {/* Loading dots */}
            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                  <Bot size={13} />
                </div>
                <div className="bg-bg-soft border border-ink-line rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-muted animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions (only show when conversation is short) */}
          {messages.length <= 2 && !loading && (
            <div className="px-4 pb-3 flex flex-wrap gap-2 shrink-0">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-ink-line text-ink-muted hover:border-accent/50 hover:text-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-ink-line bg-bg-soft/40 shrink-0">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ask me anything about Muhammad…"
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-dim outline-none"
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || loading}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0',
                  input.trim() && !loading
                    ? 'bg-accent text-black hover:scale-110 active:scale-95'
                    : 'bg-bg-soft border border-ink-line text-ink-dim cursor-not-allowed'
                )}
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
