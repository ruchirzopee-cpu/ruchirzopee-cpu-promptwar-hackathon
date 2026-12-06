import { Bot, Globe, Send, Trash2, User } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import StructuredAiPanel from '../components/StructuredAiPanel';
import { useLanguage } from '../hooks/useLanguage';
import { askAssistant } from '../services/api';
import type { StructuredAIResponse } from '../types/scheme';
import { INDIAN_LANGUAGES } from '../utils/languages';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  structured?: StructuredAIResponse;
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AssistantPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage, ui } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialHandledRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !initialHandledRef.current) {
      initialHandledRef.current = true;
      setSearchParams({}, { replace: true });
      void sendMessage(q, language);
    }
  }, [searchParams]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text: string, activeLanguage: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: formatTime(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const historyPayload = nextMessages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const reply = await askAssistant({
        question: trimmed,
        language: activeLanguage,
        history: historyPayload,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.answer,
        timestamp: formatTime(),
        structured: reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reach AI Scheme Assistant.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input, language);
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F7FA] tracking-tight">
            {ui.assistant.title}
          </h1>
          <p className="text-sm sm:text-base text-[#A9BDCE] mt-1.5 max-w-2xl">
            {ui.assistant.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-[#102333] border border-[#29465B] rounded-lg px-3 py-2">
            <Globe className="w-4 h-4 text-[#83B9E8]" aria-hidden="true" />
            <label htmlFor="chat-language" className="text-xs font-medium text-[#A9BDCE]">
              {ui.common.languageLabel}
            </label>
            <select
              id="chat-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="text-xs font-semibold text-[#F4F7FA] bg-transparent focus:outline-none cursor-pointer"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name === lang.nativeName
                    ? lang.name
                    : `${lang.nativeName} (${lang.name})`}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={messages.length === 0 && !error}
            onClick={() => {
              setMessages([]);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#29465B] bg-[#102333] text-xs font-semibold text-[#F4F7FA] hover:bg-[#0B1D2B] hover:border-[#83B9E8]/55 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#83B9E8]" aria-hidden="true" />
            {ui.assistant.clearConversation}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Suggested Questions Sidebar */}
        <aside className="lg:col-span-4 bg-[#102333] rounded-xl border border-[#29465B] shadow-[0_12px_32px_rgba(2,10,18,0.4)] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F4F7FA]">
              {ui.assistant.suggestedTitle}
            </h2>
            <p className="text-xs text-[#A9BDCE] mt-1">
              {ui.assistant.suggestedHintPrefix} {language}.
            </p>
          </div>

          <div className="space-y-2">
            {ui.assistant.suggestedQuestions.map((q, idx) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => {
                  const isMarathiPrompt = idx === 4;
                  const nextLang = isMarathiPrompt ? 'Marathi' : language;
                  if (isMarathiPrompt) {
                    setLanguage('Marathi');
                  }
                  void sendMessage(q, nextLang);
                }}
                className="w-full text-start px-3.5 py-2.5 rounded-lg bg-[#0B1D2B] hover:bg-[#102D46] border border-[#29465B] hover:border-[#83B9E8]/60 text-xs sm:text-sm text-[#F4F7FA] transition-colors cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#29465B] text-xs text-[#A9BDCE]/85 leading-relaxed">
            {ui.assistant.privacyNote}
          </div>
        </aside>

        {/* Chat Workspace */}
        <section className="lg:col-span-8 bg-[#102333] rounded-xl border border-[#29465B] shadow-[0_12px_32px_rgba(2,10,18,0.42)] flex flex-col min-h-[540px] max-h-[75vh]">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.length === 0 && !loading ? (
              <div className="py-12 text-center max-w-md mx-auto">
                <div className="w-11 h-11 rounded-xl bg-[#102D46] border border-[#83B9E8]/40 text-[#83B9E8] flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(131,185,232,0.16)]">
                  <Bot className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-[#F4F7FA]">
                  {ui.assistant.emptyTitle}
                </p>
                <p className="text-sm text-[#A9BDCE] mt-2 leading-relaxed">
                  {ui.assistant.emptyDesc}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'flex items-end justify-end gap-2.5'
                      : 'flex items-start justify-start gap-2.5'
                  }
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-lg bg-[#102D46] border border-[#83B9E8]/35 text-[#83B9E8] flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}

                  {msg.role === 'user' ? (
                    <div className="max-w-[82%] space-y-1 text-end">
                      <div className="rounded-2xl rounded-ee-sm bg-[#102D46] border border-[#83B9E8]/40 text-[#F4F7FA] shadow-[0_6px_18px_rgba(2,10,18,0.3)] px-4 py-3 text-sm leading-relaxed text-start">
                        {msg.text}
                      </div>
                      <span className="block text-[11px] text-[#A9BDCE]/75 tabular-nums">
                        {ui.assistant.youLabel} · {msg.timestamp}
                      </span>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="rounded-2xl rounded-ss-sm bg-[#0B1D2B] border border-[#29465B] p-5">
                        {msg.structured ? (
                          <StructuredAiPanel data={msg.structured} />
                        ) : (
                          <p className="text-sm text-[#F4F7FA]">{msg.text}</p>
                        )}
                      </div>
                      <span className="block text-[11px] text-[#A9BDCE]/75 tabular-nums">
                        {ui.assistant.assistantLabel} · {msg.timestamp}
                      </span>
                    </div>
                  )}

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-[#83B9E8] text-[#071522] flex items-center justify-center shrink-0 mb-5">
                      <User className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102D46] border border-[#83B9E8]/35 text-[#83B9E8] flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl rounded-ss-sm bg-[#0B1D2B] border border-[#29465B] px-5 py-4 flex items-center gap-3 text-sm text-[#F4F7FA]">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#83B9E8] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#83B9E8] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#83B9E8] animate-bounce" />
                  </span>
                  <span>
                    {ui.assistant.loadingPrefix} {language}...
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-[#24131A] border border-rose-400/40 p-4 text-sm text-rose-200">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#29465B] bg-[#102333] rounded-b-xl flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${ui.assistant.inputPlaceholderPrefix} ${language}...`}
              aria-label={ui.assistant.inputAriaLabel}
              className="flex-1 h-11 px-4 rounded-lg bg-[#0B1D2B] border border-[#29465B] text-sm text-[#F4F7FA] placeholder:text-[#A9BDCE]/65 focus:bg-[#102333] focus:border-[#83B9E8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#83B9E8] hover:bg-[#DCE6EF] disabled:opacity-50 text-[#071522] text-sm font-semibold shadow-[0_4px_14px_rgba(131,185,232,0.2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{ui.assistant.sendButton}</span>
              <Send className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
