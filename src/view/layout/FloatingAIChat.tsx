import { useEffect, useMemo, useState } from 'react';
import type { Account } from '../../model/types';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface FloatingAIChatProps {
  currentUser: Account;
}

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

export default function FloatingAIChat({ currentUser }: FloatingAIChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello ${currentUser.name}. I can help with ${currentUser.role} tasks in the Student Behavior Report System.`,
    },
  ]);

  const rolePrompt = useMemo(() => {
    if (currentUser.role === 'admin') return 'You are an assistant for Admin tasks in a Student Behavior Report System.';
    if (currentUser.role === 'guidance') return 'You are an assistant for Guidance counseling tasks in a Student Behavior Report System.';
    return 'You are an assistant for Student tasks in a Student Behavior Report System.';
  }, [currentUser.role]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined;
    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: text },
        {
          role: 'assistant',
          content: 'AI is not configured yet. Set VITE_OPENROUTER_API_KEY in your .env.local file and restart the app.',
        },
      ]);
      setInput('');
      return;
    }

    const userMessage: ChatMessage = { role: 'user', content: text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Student Behavior Report System',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          messages: [
            { role: 'system', content: rolePrompt },
            ...nextMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenRouter error ${response.status}: ${errorBody}`);
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = data.choices?.[0]?.message?.content?.trim() || 'No response from AI.';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'AI request failed. Please verify key, model access, and network.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`ai-chat-fab ${open ? 'ai-chat-fab--dim' : ''}`}
        aria-expanded={open}
        aria-controls="ai-chat-panel"
        aria-label="Toggle AI assistant"
      >
        AI
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="ai-chat-backdrop"
            aria-label="Close AI assistant"
            onClick={() => setOpen(false)}
          />
          <section
            id="ai-chat-panel"
            className="ai-chat-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-chat-title"
          >
            <header className="ai-chat-header">
              <div className="ai-chat-header-text">
                <p id="ai-chat-title" className="ai-chat-title">
                  AI Assistant
                </p>
                <p className="ai-chat-subtitle">SBRS · {currentUser.role}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="ai-chat-close">
                Close
              </button>
            </header>

            <div className="ai-chat-messages">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`ai-chat-message ${message.role}`}>
                  {message.content}
                </div>
              ))}
              {loading ? <div className="ai-chat-message assistant ai-chat-thinking">Thinking…</div> : null}
            </div>

            <div className="ai-chat-input-wrap">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask about reviews, submissions, or your role…"
                className="ai-chat-input"
                enterKeyHint="send"
                autoComplete="off"
              />
              <button type="button" onClick={() => void sendMessage()} className="ai-chat-send" disabled={loading}>
                Send
              </button>
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}
