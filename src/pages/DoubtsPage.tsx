import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Flag,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_BY_DEPT } from '../data/seedData';
import type { Doubt, DoubtLanguage, SourceReference } from '../types';
import { askDoubtWithAI } from '../utils/aiClient';
import { retrieveRelevantApprovedSources } from '../utils/logic';

interface DoubtsPageProps {
  mode: 'ask' | 'circle' | 'senior-inbox' | 'tutor-moderation';
}

export const DoubtsPage: React.FC<DoubtsPageProps> = ({ mode }) => {
  const {
    state,
    currentUser,
    createDoubt,
    addDoubtReply,
    toggleHelpfulReply,
    resolveDoubt,
    reportDoubt,
    clearDoubtReport,
    deleteDoubt,
    markMateAiExplained,
  } = useApp();

  // Ask a Doubt form + AI state
  const [subject, setSubject] = useState(
    SUBJECTS_BY_DEPT[currentUser?.department || 'CSE']?.[0] || 'Operating Systems'
  );
  const [topic, setTopic] = useState('Deadlocks');
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState<DoubtLanguage>('English');
  const [attachedFileName, setAttachedFileName] = useState('');
  const [routeToRole, setRouteToRole] = useState<'senior' | 'tutor'>('senior');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreview, setAiPreview] = useState<{
    answer: string;
    sourceType: 'gemini' | 'demo-fallback';
    sources: SourceReference[];
    needsHumanRouting: boolean;
    notice?: string;
  } | null>(null);
  const [followUpInput, setFollowUpInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'student' | 'ai'; text: string }[]>([]);
  const [submitNotice, setSubmitNotice] = useState('');

  // Forum filters & replies
  const [filterText, setFilterText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Answered' | 'Resolved'>('All');
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const allSubjects = Array.from(new Set(Object.values(SUBJECTS_BY_DEPT).flat()));

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAiLoading(true);
    setSubmitNotice('');

    const retrieved = retrieveRelevantApprovedSources(question, subject, state.resources);
    const result = await askDoubtWithAI({
      question,
      subject,
      topic,
      language,
      retrievedSources: retrieved,
    });

    setAiPreview({
      answer: result.answer,
      sourceType: result.sourceType,
      sources: retrieved,
      needsHumanRouting: result.needsHumanRouting,
      notice: result.notice,
    });
    setChatHistory([
      { role: 'student', text: question },
      { role: 'ai', text: result.answer },
    ]);
    markMateAiExplained();
    setAiLoading(false);
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpInput.trim() || !aiPreview) return;
    const msg = followUpInput.trim();
    setFollowUpInput('');
    setAiLoading(true);

    const nextHistory = [...chatHistory, { role: 'student' as const, text: msg }];
    const result = await askDoubtWithAI({
      question: msg,
      subject,
      topic,
      language,
      retrievedSources: aiPreview.sources,
      conversationHistory: nextHistory.map((m) => ({
        role: m.role === 'student' ? 'Student' : 'MATE AI',
        text: m.text,
      })),
    });

    setChatHistory([...nextHistory, { role: 'ai', text: result.answer }]);
    setAiPreview((prev) => (prev ? { ...prev, answer: result.answer } : prev));
    setAiLoading(false);
  };

  const handleRouteAndPostDoubt = () => {
    if (!question.trim()) return;
    const doubtTitle =
      title.trim() || `${subject} (${topic}): ${question.trim().slice(0, 65)}`;
    const posted = createDoubt({
      subject,
      topic: topic.trim() || 'General',
      title: doubtTitle,
      question,
      language,
      attachedFileName: attachedFileName.trim() || undefined,
      aiExplanation: aiPreview?.answer,
      aiSourceType: aiPreview?.sourceType,
      sourceRefs: aiPreview?.sources || retrieveRelevantApprovedSources(question, subject, state.resources),
      routeToRole,
    });
    setSubmitNotice(
      `Posted to Campus Doubt Circle & routed to ${posted.routedToUserName || routeToRole}. You will be notified when a reply arrives.`
    );
    setTitle('');
    setQuestion('');
    setAttachedFileName('');
  };

  const filteredDoubts = state.doubts
    .filter((d) => {
      if (mode === 'senior-inbox') {
        const matchSenior =
          d.routedToUserId === currentUser.id ||
          currentUser.subjects.includes(d.subject) ||
          d.status === 'Open';
        if (!matchSenior) return false;
      }
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (filterText.trim()) {
        const q = filterText.toLowerCase();
        return `${d.title} ${d.question} ${d.subject} ${d.topic} ${d.studentName}`.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (mode === 'tutor-moderation' && a.reported !== b.reported) {
        return a.reported ? -1 : 1;
      }
      return 0;
    });

  const renderDoubtThread = (d: Doubt) => (
    <article key={d.id} className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{d.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{d.topic}</span>
            <span aria-hidden="true">·</span>
            <span>{d.language}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                d.status === 'Resolved'
                  ? 'text-emerald-700 font-semibold'
                  : d.status === 'Answered'
                  ? 'text-blue-700 font-semibold'
                  : 'text-amber-700 font-semibold'
              }
            >
              {d.status}
            </span>
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">{d.title}</h3>
          <div className="text-xs text-slate-500 mt-0.5">
            Asked by {d.studentName} · {new Date(d.createdAt).toLocaleDateString()}
            {d.routedToUserName ? ` · Routed to ${d.routedToUserName}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(d.studentId === currentUser.id || currentUser.role === 'tutor') &&
            d.status !== 'Resolved' && (
              <button
                type="button"
                onClick={() => resolveDoubt(d.id)}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold"
              >
                Mark Resolved
              </button>
            )}
          {!d.reported ? (
            <button
              type="button"
              onClick={() => reportDoubt(d.id, 'Requested tutor review')}
              aria-label={`Report thread ${d.title}`}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-500 hover:text-amber-700"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="text-xs text-rose-700 font-semibold inline-flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Reported
            </span>
          )}
          {currentUser.role === 'tutor' && d.reported && (
            <>
              <button
                type="button"
                onClick={() => clearDoubtReport(d.id)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium"
              >
                Dismiss Flag
              </button>
              <button
                type="button"
                onClick={() => deleteDoubt(d.id)}
                aria-label={`Remove flagged thread ${d.title}`}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">{d.question}</p>

      {d.attachedFileName && (
        <div className="text-xs text-blue-700 font-medium">Attachment: {d.attachedFileName}</div>
      )}

      {d.aiExplanation && (
        <div className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-blue-700 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              MATE AI Grounded Explanation
            </span>
            <span className="text-slate-500">
              {d.aiSourceType === 'gemini' ? 'Gemini AI' : 'Demo Explanation Fallback'}
            </span>
          </div>
          <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
            {d.aiExplanation}
          </p>
          {d.sourceRefs.length > 0 && (
            <div className="pt-2 border-t border-blue-100 space-y-1">
              <div className="text-[11px] font-medium text-slate-500">
                Retrieved Source References:
              </div>
              {d.sourceRefs.map((ref) => (
                <div key={ref.resourceId} className="text-xs text-blue-700">
                  · {ref.resourceTitle} ({ref.pageRef})
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Replies */}
      <div className="space-y-2.5">
        {d.replies.map((rep) => (
          <div
            key={rep.id}
            className={`p-3.5 rounded-xl border ${
              rep.isTutorVerified
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-[#F8FBFF] border-blue-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{rep.authorName}</span>
                <span className="text-slate-500 capitalize">({rep.authorRole})</span>
                {rep.isTutorVerified && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Tutor-Verified Answer
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleHelpfulReply(d.id, rep.id)}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-700 tabular-nums"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{rep.helpfulCount}</span>
              </button>
            </div>
            <p className="text-xs text-slate-700 mt-2 leading-relaxed">{rep.content}</p>
          </div>
        ))}
      </div>

      {/* Reply Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = replyInputs[d.id] || '';
          if (!val.trim()) return;
          addDoubtReply(d.id, val, currentUser.role === 'tutor');
          setReplyInputs((prev) => ({ ...prev, [d.id]: '' }));
        }}
        className="flex gap-2 pt-1"
      >
        <input
          type="text"
          aria-label={`Reply to ${d.title}`}
          value={replyInputs[d.id] || ''}
          onChange={(e) => setReplyInputs((prev) => ({ ...prev, [d.id]: e.target.value }))}
          placeholder={
            currentUser.role === 'tutor'
              ? 'Write a tutor-verified explanation...'
              : 'Add a peer or senior reply...'
          }
          className="flex-1 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Reply</span>
        </button>
      </form>
    </article>
  );

  if (mode === 'ask') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              AI Doubt Clarification & Smart Doubt Routing
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Supports English, Tamil, and Tanglish. Citations are strictly retrieved from tutor-approved materials.
            </p>
          </div>

          {submitNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{submitNotice}</span>
            </div>
          )}

          <form onSubmit={handleGenerateAI} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="doubt-subj" className="block text-xs font-medium text-slate-700 mb-1">
                  Subject
                </label>
                <select
                  id="doubt-subj"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                >
                  {allSubjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="doubt-topic" className="block text-xs font-medium text-slate-700 mb-1">
                  Topic
                </label>
                <input
                  id="doubt-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Deadlocks"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="doubt-lang" className="block text-xs font-medium text-slate-700 mb-1">
                  Language
                </label>
                <select
                  id="doubt-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as DoubtLanguage)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                >
                  <option value="English">English</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Tanglish">Tanglish</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="doubt-title" className="block text-xs font-medium text-slate-700 mb-1">
                Doubt Summary Title
              </label>
              <input
                id="doubt-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., How does Banker safety sequence guarantee deadlock avoidance?"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="doubt-question" className="block text-xs font-medium text-slate-700 mb-1">
                Your Academic Question
              </label>
              <textarea
                id="doubt-question"
                required
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask naturally in English, Tamil, or Tanglish..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="doubt-file" className="block text-xs font-medium text-slate-700 mb-1">
                  Attach Supporting File Name (optional)
                </label>
                <input
                  id="doubt-file"
                  type="text"
                  value={attachedFileName}
                  onChange={(e) => setAttachedFileName(e.target.value)}
                  placeholder="rag_diagram.png"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="doubt-route" className="block text-xs font-medium text-slate-700 mb-1">
                  Smart Doubt Routing Target
                </label>
                <select
                  id="doubt-route"
                  value={routeToRole}
                  onChange={(e) => setRouteToRole(e.target.value as 'senior' | 'tutor')}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                >
                  <option value="senior">Route to Subject Senior Mentor</option>
                  <option value="tutor">Escalate to Faculty Tutor</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={aiLoading}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? 'Analyzing Approved Notes...' : 'Get AI Explanation'}</span>
              </button>

              <button
                type="button"
                onClick={handleRouteAndPostDoubt}
                className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold inline-flex items-center gap-2"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Post & Route to Senior/Tutor</span>
              </button>
            </div>
          </form>
        </div>

        {/* AI Output + Follow-Up Chat */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between min-h-[420px]">
          {!aiPreview ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <BookOpen className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Grounded Explanation Preview
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Submit a question on the left to retrieve matching approved resources, see step-by-step reasoning, and ask follow-up questions.
              </p>
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-blue-100 pb-3">
                <span className="font-semibold text-blue-700">
                  {aiPreview.sourceType === 'gemini' ? 'Live Gemini AI Explanation' : 'Demo Explanation Fallback'}
                </span>
                {aiPreview.notice && <span className="text-slate-500">{aiPreview.notice}</span>}
              </div>

              <div className="space-y-3 overflow-y-auto max-h-72 pr-1 flex-1">
                {chatHistory.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl text-xs leading-relaxed whitespace-pre-line ${
                      m.role === 'student'
                        ? 'bg-blue-600 text-white ml-8'
                        : 'bg-[#F8FBFF] border border-blue-100 text-slate-800 mr-4'
                    }`}
                  >
                    <div className={`font-semibold mb-1 text-[11px] ${m.role === 'student' ? 'text-blue-100' : 'text-blue-700'}`}>
                      {m.role === 'student' ? 'You' : 'MATE AI'}
                    </div>
                    {m.text}
                  </div>
                ))}
              </div>

              {/* Grounded Source References */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100">
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  Retrieved Approved Sources ({aiPreview.sources.length})
                </div>
                {aiPreview.sources.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No matching approved document excerpts found. Route this doubt to a human senior or tutor for verified guidance.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {aiPreview.sources.map((s) => (
                      <div key={s.resourceId} className="text-xs text-blue-700">
                        · {s.resourceTitle} — <span className="text-slate-500">{s.pageRef}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleFollowUp} className="flex gap-2">
                <input
                  type="text"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  placeholder="Ask a follow-up question..."
                  className="flex-1 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Follow up
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          aria-label="Search Campus Doubt Circle"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Search doubts by topic, subject, or student..."
          className="w-full sm:w-80 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
        />

        <div className="flex items-center gap-1 p-1 bg-blue-50 rounded-lg border border-blue-100">
          {(['All', 'Open', 'Answered', 'Resolved'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                statusFilter === s ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filteredDoubts.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-blue-100 shadow-xs text-center text-sm text-slate-500">
          No discussion threads match the current filter.
        </div>
      ) : (
        <div className="space-y-4">{filteredDoubts.map(renderDoubtThread)}</div>
      )}
    </div>
  );
};
