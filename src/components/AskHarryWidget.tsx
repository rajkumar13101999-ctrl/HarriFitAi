import { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Sparkles, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { computeProfileContext } from '../data/catalog';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTIONS = [
  'Suggest a quick post-workout meal',
  'How much protein should I eat today?',
  'Give me a 20-min home workout',
];

export function AskHarryWidget() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi ${profile?.fullName?.split(' ')[0] || 'there'}! I'm Harry, your AI Fitness Coach. Ask me about workouts, meals, protein targets, or recovery. (General fitness guidance only, not medical advice.)`,
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const ctx = computeProfileContext(profile, {
        proteinConsumed: 0,
        caloriesConsumed: 0,
        waterLiters: 0,
        workoutsDone: 0,
      });
      const res = await fetch('/api/harry/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          context: ctx,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Coach unavailable right now.');
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply || 'Stay consistent and hydrated!' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach Harry right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40">
      {open ? (
        <div className="w-[340px] sm:w-[370px] h-[480px] bg-navy-brand text-white border border-dark-outline-variant rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-dark-surface-container-lowest border-b border-dark-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-lime-brand text-on-lime-brand flex items-center justify-center">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-headline font-bold text-sm leading-tight">Ask Harry</p>
                <p className="text-[11px] text-dark-primary">AI Fitness Coach</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Ask Harry chat"
              className="p-1.5 rounded-lg text-dark-primary hover:bg-dark-surface-container cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-lime-brand text-on-lime-brand font-medium'
                      : 'bg-dark-surface-container text-white border border-dark-outline-variant'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-dark-primary px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-brand" />
                Harry is thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void sendMessage(s)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-dark-surface-container hover:bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-dark-surface-container-lowest border-t border-dark-outline-variant flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about workouts or nutrition..."
              className="flex-1 bg-dark-surface-container text-white placeholder:text-dark-primary/60 text-sm px-3 py-2 rounded-lg border border-dark-outline-variant focus:border-lime-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2 rounded-lg bg-lime-brand text-on-lime-brand hover:opacity-90 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-navy-brand text-white border border-lime-brand/40 shadow-xl hover:bg-dark-surface-container transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-lime-brand" aria-hidden="true" />
          <span className="font-label font-semibold text-sm whitespace-nowrap">Ask Harry</span>
        </button>
      )}
    </div>
  );
}
