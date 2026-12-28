import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, X, Zap } from 'lucide-react';
import { HarryMessage } from '../types';

interface AskHarryWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  fitnessContext: {
    weightKg: number;
    goalLabel: string;
    proteinTarget: number;
    proteinConsumed: number;
    waterLiters: number;
    dietMode: string;
    workoutsDone: number;
    workoutsTotal: number;
  };
}

const PRESETS = [
  {
    id: 'unwell-biceps',
    label: 'Feeling unwell · 30-min Bicep/Arm workout',
    prompt:
      "Hey Harry, today I am feeling not well but I just don't want to skip my workout. Could you suggest a shorter 30-minute bicep & arm workout?",
  },
  {
    id: 'mobility',
    label: 'Low-energy 20-min recovery',
    prompt: 'Can you suggest a low-energy 20-minute active recovery session?',
  },
];

export function AskHarryWidget({
  isOpen,
  onToggle,
  onClose,
  fitnessContext,
}: AskHarryWidgetProps) {
  const [messages, setMessages] = useState<HarryMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hey! I'm Harry, your personal AI Fitness Coach. Not feeling 100% today or short on time? Tap a prompt below or ask me for a custom workout or meal adjustment.",
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  async function sendToHarry(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: HarryMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/harry/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          context: fitnessContext,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data.error || 'Could not reach Harry right now. Please try again.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error while connecting to Harry. Please check your connection and try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendToHarry(inputValue);
  }

  return (
    <>
      {/* Desktop Floating Action Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label="Open Harry AI Fitness Coach chat"
        className="hidden md:inline-flex fixed bottom-6 right-6 z-50 items-center gap-2.5 px-5 py-3 rounded-full bg-navy-brand text-light-on-primary border border-dark-outline-variant shadow-lg hover:bg-light-primary-container transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-lime-brand text-on-lime-brand">
          <Bot className="w-4 h-4" aria-hidden="true" />
        </span>
        <span className="font-label text-sm font-semibold whitespace-nowrap">Ask Harry</span>
      </button>

      {/* Responsive Chat Drawer / Bottom Sheet */}
      {isOpen && (
        <aside
          aria-label="HARRYFIT AI Coach Chat"
          className="fixed inset-x-3 bottom-20 md:inset-x-auto md:bottom-24 md:right-6 z-50 md:w-96 max-h-[72vh] md:max-h-[540px] bg-light-surface-container-lowest rounded-xl border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden"
        >
          <header className="bg-navy-brand text-light-on-primary px-5 py-3.5 flex items-center justify-between border-b border-dark-outline-variant shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-lime-brand text-on-lime-brand">
                <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-headline text-sm font-bold leading-tight text-light-on-primary">
                  Harry · AI Fitness Coach
                </h2>
                <span className="font-label text-xs text-lime-brand block">
                  Adaptive workouts &amp; nutrition
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="w-8 h-8 rounded-full hover:bg-dark-surface-container flex items-center justify-center text-light-on-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-light-surface"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === 'user'
                    ? 'self-end max-w-[85%] bg-navy-brand text-light-on-primary rounded-lg px-3.5 py-2.5 font-body text-sm leading-relaxed'
                    : msg.role === 'error'
                      ? 'bg-light-error-container text-light-on-error-container rounded-lg px-3.5 py-2.5 font-body text-sm leading-relaxed border border-light-error/20'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-3.5 py-2.5 font-body text-sm leading-relaxed text-light-on-surface whitespace-pre-line'
                }
              >
                {msg.text}
              </div>
            ))}

            {isLoading && (
              <div className="self-start inline-flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-3.5 py-2.5 font-body text-sm text-light-on-surface-variant">
                <Loader2 className="w-4 h-4 animate-spin text-light-secondary" aria-hidden="true" />
                <span>Harry is drafting your plan...</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendToHarry(preset.prompt)}
                  className={
                    preset.id === 'unwell-biceps'
                      ? 'text-left px-3.5 py-1.5 rounded-full bg-lime-brand text-on-lime-brand font-label text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer'
                      : 'text-left px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-semibold hover:bg-light-surface-container-low transition-colors disabled:opacity-60 cursor-pointer'
                  }
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask Harry for a 30-min workout..."
              disabled={isLoading}
              className="flex-1 px-4 py-2 rounded-full bg-light-surface border border-light-outline-variant font-body text-sm text-light-on-surface disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-navy-brand text-lime-brand hover:bg-light-primary-container transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
