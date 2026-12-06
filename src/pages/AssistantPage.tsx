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

const SUGGESTED_QUESTIONS = [
  'What scholarships are available for college students?',
  'What government schemes support farmers?',
  'Explain housing assistance schemes.',
  'What schemes are available for women?',
  'Explain government benefits in simple Marathi.',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AssistantPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage } = useLanguage();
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
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0C1B29] tracking-tight">
            AI Scheme Assistant
          </h1>
          <p className="text-sm sm:text-base text-[#273642] mt-1.5 max-w-2xl">
            Ask questions about verified Indian government schemes and receive plain-language explanations with official portal links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-white border border-[#142B3B]/15 rounded-lg px-3 py-2">
            <Globe className="w-4 h-4 text-[#12736B]" aria-hidden="true" />
            <label htmlFor="chat-language" className="text-xs font-medium text-[#0C1B29]">
              Language:
            </label>
            <select
              id="chat-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="text-xs font-semibold text-[#0C1B29] bg-transparent focus:outline-none cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#142B3B]/15 bg-white text-xs font-semibold text-[#0C1B29] hover:bg-[#F7F5EF] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Clear Conversation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Suggested Questions Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-xl border border-[#142B3B]/12 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0C1B29]">
              Suggested Questions
            </h2>
            <p className="text-xs text-[#273642]/75 mt-1">
              Click any question below to ask SchemeSaathi in {language}.
            </p>
          </div>

          <div className="space-y-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => {
                  const nextLang = q.toLowerCase().includes('marathi') ? 'Marathi' : language;
                  if (q.toLowerCase().includes('marathi')) {
                    setLanguage('Marathi');
                  }
                  void sendMessage(q, nextLang);
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#F7F5EF] hover:bg-[#D9F0EB]/60 border border-[#142B3B]/10 text-xs sm:text-sm text-[#0C1B29] transition-colors cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#142B3B]/10 text-xs text-[#273642]/75 leading-relaxed">
            SchemeSaathi retrieves verified scheme records before answering and never guarantees eligibility. Please avoid entering Aadhaar, PAN, or bank account numbers.
          </div>
        </aside>

        {/* Chat Workspace */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-[#142B3B]/12 flex flex-col min-h-[540px] max-h-[75vh]">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.length === 0 && !loading ? (
              <div className="py-12 text-center max-w-md mx-auto">
                <div className="w-11 h-11 rounded-xl bg-[#D9F0EB] text-[#0C1B29] flex items-center justify-center mx-auto mb-4">
                  <Bot className="w-5 h-5 text-[#12736B]" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-[#0C1B29]">
                  Ask SchemeSaathi About Government Benefits
                </p>
                <p className="text-sm text-[#273642]/80 mt-2 leading-relaxed">
                  Type a question below or pick a suggested prompt to explore verified scholarships, farmer support, housing assistance, and women empowerment schemes.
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
                    <div className="w-8 h-8 rounded-lg bg-[#D9F0EB] text-[#12736B] flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}

                  {msg.role === 'user' ? (
                    <div className="max-w-[82%] space-y-1 text-right">
                      <div className="rounded-2xl rounded-br-sm bg-[#142B3B] text-white px-4 py-3 text-sm leading-relaxed text-left">
                        {msg.text}
                      </div>
                      <span className="block text-[11px] text-[#273642]/60 tabular-nums">
                        You · {msg.timestamp}
                      </span>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="rounded-2xl rounded-tl-sm bg-[#F7F5EF] border border-[#142B3B]/10 p-5">
                        {msg.structured ? (
                          <StructuredAiPanel data={msg.structured} />
                        ) : (
                          <p className="text-sm text-[#273642]">{msg.text}</p>
                        )}
                      </div>
                      <span className="block text-[11px] text-[#273642]/60 tabular-nums">
                        SchemeSaathi Assistant · {msg.timestamp}
                      </span>
                    </div>
                  )}

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-[#142B3B] text-white flex items-center justify-center shrink-0 mb-5">
                      <User className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#D9F0EB] text-[#12736B] flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-[#F7F5EF] border border-[#142B3B]/10 px-5 py-4 flex items-center gap-3 text-sm text-[#0C1B29]">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#168C83] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#168C83] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#168C83] animate-bounce" />
                  </span>
                  <span>Retrieving verified schemes and preparing answer in {language}...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#142B3B]/10 bg-white rounded-b-xl flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about verified schemes in ${language}...`}
              aria-label="Ask SchemeSaathi AI Assistant"
              className="flex-1 h-11 px-4 rounded-lg bg-[#F7F5EF] border border-[#142B3B]/15 text-sm text-[#0C1B29] focus:bg-white focus:border-[#168C83] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#12736B] hover:bg-[#0E5D57] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
