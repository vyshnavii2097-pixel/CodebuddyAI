import React, { useRef, useState } from 'react';
import {
  AnalysisResult,
  ChatMessage,
  ResultTab,
  SupportedLanguage,
} from './types/tutor';
import {
  CodeSample,
  getDefaultSampleForLanguage,
  HACKATHON_DEMO_CODE,
} from './data/samples';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CodeEditorPane } from './components/CodeEditorPane';
import { ResultsDashboard } from './components/ResultsDashboard';
import { CodeBuddyMascotIcon } from './components/CodeBuddyLogo';

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('Python');
  const [code, setCode] = useState<string>(HACKATHON_DEMO_CODE);
  const [submittedCode, setSubmittedCode] = useState<string>(HACKATHON_DEMO_CODE);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('explanation');
  const [activeLine, setActiveLine] = useState<number | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState<boolean>(false);

  const studioRef = useRef<HTMLElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const scrollToStudio = () => {
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const runAnalysis = async (
    targetLanguage: SupportedLanguage = language,
    targetCode: string = code
  ) => {
    if (!targetCode.trim()) {
      setValidationError(
        'Please paste or type some code before clicking Explain My Code.'
      );
      editorRef.current?.focus();
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsAnalyzing(true);
    setActiveLine(null);
    setSubmittedCode(targetCode);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: targetLanguage, code: targetCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            'Something went wrong while analyzing your code. Please try again.'
        );
      }

      setAnalysis(data as AnalysisResult);
      setActiveTab('explanation');
      setChatMessages([]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach CodeBuddy AI right now. Please try again.';
      setApiError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleHeroExplainDemo = () => {
    scrollToStudio();
    runAnalysis(language, code);
  };

  const handleGetStarted = () => {
    scrollToStudio();
    setTimeout(() => {
      editorRef.current?.focus();
    }, 350);
  };

  const handleSelectLanguageSample = (lang: SupportedLanguage) => {
    const sample = getDefaultSampleForLanguage(lang);
    setLanguage(sample.language);
    setCode(sample.code);
    setValidationError(null);
    setApiError(null);
    scrollToStudio();
  };

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    setValidationError(null);
    // If editor holds an unmodified sample or is empty, swap to the new language's sample for convenience
    const matchesExistingSample =
      !code.trim() ||
      code === HACKATHON_DEMO_CODE ||
      code === getDefaultSampleForLanguage(language).code;
    if (matchesExistingSample) {
      const nextSample = getDefaultSampleForLanguage(nextLang);
      setCode(nextSample.code);
    }
  };

  const handleLoadSample = (sample: CodeSample) => {
    setLanguage(sample.language);
    setCode(sample.code);
    setValidationError(null);
    setApiError(null);
    setActiveLine(null);
  };

  const handleClear = () => {
    setCode('');
    setValidationError(null);
    setActiveLine(null);
    editorRef.current?.focus();
  };

  const handleApplyFix = (correctedCode: string) => {
    setCode(correctedCode);
    setValidationError(null);
    setActiveLine(null);
  };

  const handleSendChat = async (question: string) => {
    if (isChatStreaming) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };

    const assistantId = `assistant-${Date.now()}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    };

    const priorHistory = chatMessages.map(({ role, content }) => ({
      role,
      content,
    }));

    setChatMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setIsChatStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code: submittedCode || code,
          analysisContext: analysis
            ? {
                summary: analysis.summary,
                difficulty: analysis.difficulty,
                errors: analysis.errors,
                concepts: analysis.concepts.map((c) => c.name),
              }
            : null,
          history: priorHistory,
          question,
        }),
      });

      if (!response.ok || !response.body) {
        let errorMsg = 'CodeBuddy could not answer right now. Please try again.';
        try {
          const errJson = await response.json();
          if (errJson?.error) errorMsg = errJson.error;
        } catch {
          // Ignore JSON parse fallback
        }
        throw new Error(errorMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;

          try {
            const parsed = JSON.parse(payloadStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (typeof parsed.text === 'string' && parsed.text.length > 0) {
              setChatMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, content: msg.content + parsed.text }
                    : msg
                )
              );
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message !== 'Unexpected end of JSON input') {
              throw innerErr;
            }
          }
        }
      }
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Sorry, I ran into a connection issue. Please try asking again.';
      setChatMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: errText } : msg
        )
      );
    } finally {
      setIsChatStreaming(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFF] text-slate-900">
      <Navbar onExplainClick={handleHeroExplainDemo} />

      <main className="flex-1">
        <HeroSection
          onGetStarted={handleGetStarted}
          onExplainDemo={handleHeroExplainDemo}
          onSelectLanguageSample={handleSelectLanguageSample}
        />

        {/* Interactive Tutor Studio */}
        <section
          id="studio"
          ref={studioRef}
          className="py-12 lg:py-16 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1035]">
                  CodeBuddy Tutor Studio
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Paste your program or test the preloaded Python demo, then explore all
                  five learning tabs.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Zone: Code Editor */}
              <div className="lg:col-span-5">
                <CodeEditorPane
                  language={language}
                  code={code}
                  isAnalyzing={isAnalyzing}
                  validationError={validationError}
                  issues={analysis?.errors ?? []}
                  activeLine={activeLine}
                  editorRef={editorRef}
                  onLanguageChange={handleLanguageChange}
                  onCodeChange={(next) => {
                    setCode(next);
                    if (validationError && next.trim()) {
                      setValidationError(null);
                    }
                  }}
                  onLoadSample={handleLoadSample}
                  onClear={handleClear}
                  onAnalyze={() => runAnalysis(language, code)}
                />
              </div>

              {/* Right Zone: 5-Tab Results Dashboard */}
              <div className="lg:col-span-7">
                <ResultsDashboard
                  language={language}
                  submittedCode={submittedCode}
                  analysis={analysis}
                  isAnalyzing={isAnalyzing}
                  apiError={apiError}
                  activeTab={activeTab}
                  activeLine={activeLine}
                  chatMessages={chatMessages}
                  isChatStreaming={isChatStreaming}
                  onTabChange={setActiveTab}
                  onSelectLine={setActiveLine}
                  onApplyFix={handleApplyFix}
                  onSendChat={handleSendChat}
                  onRunAnalysis={() => runAnalysis(language, code)}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CodeBuddyMascotIcon size={28} />
            <span className="font-display text-sm font-bold text-[#0F1035]">
              CodeBuddy <span className="text-violet-700">AI</span>
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500">
              Don&apos;t just run code. Understand it.
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-500">
            <a href="#top" className="hover:text-[#0F1035] transition-colors">
              Overview
            </a>
            <a href="#studio" className="hover:text-[#0F1035] transition-colors">
              Tutor Studio
            </a>
            <a href="#features" className="hover:text-[#0F1035] transition-colors">
              Capabilities
            </a>
            <a href="#languages" className="hover:text-[#0F1035] transition-colors">
              Languages
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
