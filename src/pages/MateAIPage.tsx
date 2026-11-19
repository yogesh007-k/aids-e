import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Mic,
  MicOff,
  Navigation,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_BY_DEPT } from '../data/seedData';
import type { DoubtLanguage } from '../types';
import { askDoubtWithAI } from '../utils/aiClient';
import { retrieveRelevantApprovedSources } from '../utils/logic';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const MateAIPage: React.FC = () => {
  const { state, setActivePage, markMateAiExplained } = useApp();
  const [language, setLanguage] = useState<DoubtLanguage>('English');
  const [subject, setSubject] = useState('Operating Systems');
  const [inputText, setInputText] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [messages, setMessages] = useState<
    { role: 'user' | 'assistant'; text: string; sourceType?: string; refs?: string[] }[]
  >([
    {
      role: 'assistant',
      text: 'Vanakkam! I am MATE AI, your multilingual campus study companion. Ask a doubt in English, Tamil, or Tanglish, read approved notes aloud, or say "Open mock tests" / "Go to roadmap" to navigate.',
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const speechInputSupported = Boolean(SpeechRecognitionCtor);
  const speechOutputSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (speechOutputSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechOutputSupported]);

  const speakText = (text: string) => {
    if (!speechOutputSupported) {
      setStatusMessage('Browser text-to-speech is unavailable in this environment.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'Tamil' ? 'ta-IN' : 'en-IN';
    utterance.rate = 0.98;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (speechOutputSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const tryVoiceNavigation = (text: string): boolean => {
    const lower = text.toLowerCase();
    if (lower.includes('open mock test') || lower.includes('go to mock test')) {
      setActivePage('mock-tests');
      return true;
    }
    if (lower.includes('open roadmap') || lower.includes('go to roadmap')) {
      setActivePage('roadmap');
      return true;
    }
    if (lower.includes('open resources') || lower.includes('explore resources')) {
      setActivePage('resources');
      return true;
    }
    if (lower.includes('open exam prep') || lower.includes('exam preparation')) {
      setActivePage('exam-prep');
      return true;
    }
    if (lower.includes('open mentorship') || lower.includes('go to mentorship')) {
      setActivePage('mentorship');
      return true;
    }
    return false;
  };

  const sendQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    if (tryVoiceNavigation(trimmed)) {
      return;
    }

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInputText('');
    setLoading(true);
    setStatusMessage('');

    const retrieved = retrieveRelevantApprovedSources(trimmed, subject, state.resources);
    const result = await askDoubtWithAI({
      question: trimmed,
      subject,
      topic: 'Voice Study Session',
      language,
      retrievedSources: retrieved,
      conversationHistory: messages.map((m) => ({
        role: m.role === 'user' ? 'Student' : 'MATE AI',
        text: m.text,
      })),
    });

    markMateAiExplained();
    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: result.answer,
        sourceType: result.sourceType === 'gemini' ? 'Gemini AI' : 'Demo Fallback',
        refs: retrieved.map((r) => `${r.resourceTitle} (${r.pageRef})`),
      },
    ]);
    setLoading(false);
  };

  const toggleMicrophone = () => {
    if (!SpeechRecognitionCtor) {
      setStatusMessage(
        'Browser speech-to-text is unavailable here. Use the text input box below as a full fallback.'
      );
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition: SpeechRecognitionInstance = new SpeechRecognitionCtor();
    recognition.lang = language === 'Tamil' ? 'ta-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText(transcript);
        sendQuery(transcript);
      }
    };
    recognition.onerror = () => {
      setListening(false);
      setStatusMessage('Microphone capture was unavailable or denied. Use text input fallback below.');
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const approvedResources = state.resources.filter((r) => r.status === 'Approved');
  const allSubjects = Array.from(new Set(Object.values(SUBJECTS_BY_DEPT).flat()));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Voice & Chat Stage */}
      <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between min-h-[560px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              MATE AI — Multilingual Voice & Study Companion
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Speech Input: {speechInputSupported ? 'Supported' : 'Fallback Text Ready'} · Speech Output:{' '}
              {speechOutputSupported ? 'Supported' : 'Text Only'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="MATE AI subject context"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {allSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              aria-label="MATE AI language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as DoubtLanguage)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              <option value="English">English</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Tanglish">Tanglish</option>
            </select>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            {statusMessage}
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-4 space-y-3 max-h-[380px]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl text-sm leading-relaxed whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-blue-600 border border-blue-600 text-white ml-10 shadow-xs'
                  : 'bg-[#F8FBFF] border border-blue-100 text-slate-800 mr-6'
              }`}
            >
              <div
                className={`flex items-center justify-between gap-2 text-xs mb-1.5 ${
                  msg.role === 'user' ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                <span className="font-semibold">
                  {msg.role === 'user' ? 'You' : `MATE AI ${msg.sourceType ? `(${msg.sourceType})` : ''}`}
                </span>
                {msg.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => (speaking ? stopSpeaking() : speakText(msg.text))}
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speaking ? 'Stop' : 'Read Aloud'}</span>
                  </button>
                )}
              </div>
              {msg.text}
              {msg.refs && msg.refs.length > 0 && (
                <div className="mt-2 pt-2 border-t border-blue-100 text-xs text-blue-700">
                  Sources: {msg.refs.join(' · ')}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="p-3 rounded-xl bg-[#F8FBFF] border border-blue-100 text-xs text-slate-500">
              MATE AI is reviewing approved resources...
            </div>
          )}
        </div>

        {/* Input & Voice Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(inputText);
          }}
          className="pt-4 border-t border-blue-100 flex items-center gap-2.5"
        >
          <button
            type="button"
            onClick={toggleMicrophone}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            className={`p-3 rounded-xl border transition-colors shrink-0 ${
              listening
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            aria-label="Ask MATE AI a spoken or typed question"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask in ${language} or type "Open mock tests"...`}
            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>

      {/* Read Notes Aloud & Voice Navigation Deck */}
      <div className="lg:col-span-4 space-y-5">
        <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Read Approved Notes Aloud</span>
          </h3>
          <p className="text-xs text-slate-500">
            Click any tutor-approved material to hear its summary & key concepts via Text-to-Speech.
          </p>
          <div className="space-y-2.5">
            {approvedResources.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 truncate">{r.title}</div>
                  <div className="text-[11px] text-slate-500">{r.subject}</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${r.title}. ${r.description}. ${r.extractedText ? r.extractedText.slice(0, 400) : ''}`
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-medium shrink-0 inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            <span>Quick Voice & Text Commands</span>
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Explain Deadlock vs Starvation in Tanglish', action: () => sendQuery('Deadlock-kum Starvation-kum enna difference? Tanglish-la explain pannunga') },
              { label: 'Open Mock Tests', action: () => setActivePage('mock-tests') },
              { label: 'Open Learning Roadmap', action: () => setActivePage('roadmap') },
              { label: 'Open Exam Preparation', action: () => setActivePage('exam-prep') },
            ].map((cmd) => (
              <button
                key={cmd.label}
                type="button"
                onClick={cmd.action}
                className="w-full text-left px-3 py-2 rounded-lg bg-[#F8FBFF] hover:bg-blue-50 border border-blue-100 text-xs text-slate-700 hover:text-blue-700 font-medium transition-colors"
              >
                {cmd.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
