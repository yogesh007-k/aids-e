import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Plus,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateRevisionDigestWithAI } from '../utils/aiClient';
import { computeWeakTopics } from '../utils/logic';

export const ExamPrepPage: React.FC = () => {
  const { state, currentUser, toggleStudyGoal, addStudyGoal, setActivePage, downloadResource } =
    useApp();

  const [selectedSubject, setSelectedSubject] = useState('Operating Systems');
  const [goalInput, setGoalInput] = useState('');
  const [revisionLoading, setRevisionLoading] = useState(false);
  const [revisionDigest, setRevisionDigest] = useState<{
    subject: string;
    sourceType: string;
    sections: { heading: string; bullets: string[] }[];
  } | null>(null);

  if (!currentUser) return null;

  const approved = state.resources.filter((r) => r.status === 'Approved');
  const subjectMaterials = approved.filter((r) => r.subject === selectedSubject);
  const pyqs = approved.filter((r) => r.resourceType === 'Previous Year Question Paper');
  const importantNotes = approved.filter(
    (r) => r.resourceType === 'Cheat Sheet' || r.resourceType === 'Important Questions'
  );
  const weakTopics = computeWeakTopics(state.testAttempts, currentUser.id);
  const completedGoals = state.studyGoals.filter((g) => g.completed).length;

  const handleGenerateLastMinuteRevision = async () => {
    setRevisionLoading(true);
    const res = await generateRevisionDigestWithAI(
      selectedSubject,
      subjectMaterials.length > 0 ? subjectMaterials : approved
    );
    setRevisionDigest({
      subject: selectedSubject,
      sourceType: res.sourceType === 'gemini' ? 'Gemini AI Digest' : 'Curated Notes Digest',
      sections: res.sections,
    });
    setRevisionLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Exam Countdowns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.examDates.map((ex) => {
          const days = Math.max(
            0,
            Math.ceil((new Date(ex.dateISO).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
          );
          return (
            <div key={ex.id} className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{ex.code}</span>
                <CalendarClock className="w-4 h-4 text-blue-600" />
              </div>
              <div className="font-display text-base font-semibold text-slate-900 mt-1">
                {ex.subject}
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-blue-600 tabular-nums">
                  {days}d
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {new Date(ex.dateISO).toLocaleDateString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weak Topics + Daily Study Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Weak-Topic Identification
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated from your actual mock test topic scores (&lt;70% accuracy)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('mock-tests')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Retake Quiz
            </button>
          </div>

          {weakTopics.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 text-xs text-slate-500">
              No weak topics flagged right now. Attempt a mock test to track topic mastery.
            </div>
          ) : (
            <div className="space-y-2.5">
              {weakTopics.map((wt) => (
                <div
                  key={`${wt.subject}-${wt.topic}`}
                  className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{wt.topic}</div>
                      <div className="text-xs text-slate-600">{wt.subject}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                      {wt.accuracyPercent}%
                    </div>
                    <div className="text-[11px] text-amber-700/80">Priority revision</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Study Goals & Progress Tracker */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Daily Revision Planner & Goals
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {completedGoals}/{state.studyGoals.length} goals checked off
              </p>
            </div>
          </div>

          <div className="w-full bg-blue-50 rounded-full h-2 border border-blue-100 overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all"
              style={{
                width: `${
                  state.studyGoals.length
                    ? Math.round((completedGoals / state.studyGoals.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="space-y-2">
            {state.studyGoals.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleStudyGoal(g.id)}
                className="w-full text-left p-3 rounded-xl bg-[#F8FBFF] hover:bg-blue-50/70 border border-blue-100 flex items-center gap-3 transition-colors"
              >
                {g.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-xs font-medium ${
                      g.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {g.text}
                  </div>
                  <div className="text-[11px] text-slate-500">{g.subject}</div>
                </div>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!goalInput.trim()) return;
              addStudyGoal(goalInput, selectedSubject);
              setGoalInput('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              aria-label="Add daily study goal"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="Add today's revision target..."
              className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>
      </div>

      {/* Last-Minute Revision Generator */}
      <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Last-Minute Revision Organizer</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Synthesizes approved notes for a subject into concise exam-ready revision sections
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Select subject for last-minute revision"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              <option value="Operating Systems">Operating Systems</option>
              <option value="Database Management Systems">Database Management Systems</option>
              <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateLastMinuteRevision}
              disabled={revisionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{revisionLoading ? 'Organizing...' : 'Build Revision Sheet'}</span>
            </button>
          </div>
        </div>

        {revisionDigest && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {revisionDigest.sections.map((sec) => (
              <div
                key={sec.heading}
                className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 space-y-2"
              >
                <div className="text-sm font-semibold text-blue-700">{sec.heading}</div>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {sec.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PYQs & Important Questions Packs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Previous-Year Question Papers ({pyqs.length})</span>
          </h3>
          {pyqs.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">{r.title}</div>
                <div className="text-xs text-slate-500">{r.subject} · {r.format}</div>
              </div>
              <button
                type="button"
                onClick={() => downloadResource(r.id)}
                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-medium shrink-0"
              >
                Download
              </button>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Cheat Sheets & Important Questions ({importantNotes.length})
          </h3>
          {importantNotes.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">{r.title}</div>
                <div className="text-xs text-slate-500">{r.subject} · {r.format}</div>
              </div>
              <button
                type="button"
                onClick={() => downloadResource(r.id)}
                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-medium shrink-0"
              >
                Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
