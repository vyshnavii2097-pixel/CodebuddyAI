import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { ChatMessage, SupportedLanguage } from '../../types/tutor';
import { CodeBuddyMascotIcon } from '../CodeBuddyLogo';
import { CodeBlock } from '../CodeBlock';

interface AskCodeBuddyTabProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  hasErrors: boolean;
  language: SupportedLanguage;
  onSendMessage: (question: string) => void;
}

const renderFormattedInline = (text: string): React.ReactNode[] => {
  // Split inline code (`...`) and **bold** safely without dangerouslySetInnerHTML
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-slate-100 text-violet-800 border border-slate-200/80"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0F1035]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const ChatMessageContent: React.FC<{
  content: string;
  language: SupportedLanguage;
  isUser: boolean;
}> = ({ content, language, isUser }) => {
  if (isUser) {
    return <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>;
  }

  // Split fenced code blocks ```lang ... ```
  const segments = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9+#-]*\n/, '').trim();
          return (
            <CodeBlock
              key={idx}
              code={inner}
              language={language}
              theme="light"
              showLineNumbers={false}
            />
          );
        }
        const trimmed = segment.trim();
        if (!trimmed) return null;
        return (
          <div key={idx} className="space-y-1.5 whitespace-pre-wrap">
            {trimmed.split('\n').map((line, lIdx) => (
              <p key={lIdx}>{renderFormattedInline(line)}</p>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const AskCodeBuddyTab: React.FC<AskCodeBuddyTabProps> = ({
  messages,
  isStreaming,
  hasErrors,
  language,
  onSendMessage,
}) => {
  const [input, setInput] = useState('');
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isStreaming]);

  const starterQuestions = hasErrors
    ? [
        'Explain this code more simply.',
        'Why am I getting this error?',
        'How does the fix prevent this error?',
        'Give me another example.',
        'How can I improve this program?',
      ]
    : [
        'Explain this code more simply.',
        'What is a variable in this code?',
        'Give me another example.',
        'How can I improve this program?',
      ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="flex flex-col h-[470px] animate-panel-enter">
      {/* Suggested Follow-up Questions */}
      <div className="pb-3 border-b border-slate-200 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">
          Quick questions:
        </span>
        {starterQuestions.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isStreaming}
            onClick={() => onSendMessage(q)}
            className="text-xs font-medium text-violet-800 bg-violet-50 hover:bg-violet-100 disabled:opacity-50 border border-violet-200/90 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto code-scroll py-4 space-y-4 pr-1">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <CodeBuddyMascotIcon size={54} />
            <h4 className="mt-3 font-display text-base font-bold text-[#0F1035]">
              Ask CodeBuddy anything about this {language} code
            </h4>
            <p className="mt-1 text-sm text-slate-600 max-w-md">
              I remember your submitted code, line-by-line notes, and detected issues.
              Pick a quick question above or type your own below.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="shrink-0 mt-0.5">
                    <CodeBuddyMascotIcon size={30} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    isUser
                      ? 'bg-[#0F1035] text-white'
                      : 'bg-[#F8FAFF] border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.content ? (
                    <ChatMessageContent
                      content={msg.content}
                      language={language}
                      isUser={isUser}
                    />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-600" />
                      <span>CodeBuddy is thinking...</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={handleSubmit}
        className="pt-3 border-t border-slate-200 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isStreaming}
          placeholder="Ask a follow-up question about your code..."
          aria-label="Ask CodeBuddy a question"
          className="flex-1 min-w-0 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#1E1B4B] to-[#6D28D9] hover:from-[#17153B] hover:to-[#5B21B6] disabled:opacity-50 rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
        >
          {isStreaming ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
};
