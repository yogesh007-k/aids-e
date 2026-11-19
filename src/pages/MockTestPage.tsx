import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_BY_DEPT } from '../data/seedData';
import type { MockTest, TestAttempt } from '../types';
import { generateMockTestWithAI } from '../utils/aiClient';

export const MockTestPage: React.FC = () => {
  const { state, currentUser, recordTestAttempt } = useApp();
  const [subject, setSubject] = useState('Operating Systems');
  const [semester, setSemester] = useState(4);
  const [resourceId, setResourceId] = useState('');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [questionCount, setQuestionCount] = useState(5);

  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState('');
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submittedAttempt, setSubmittedAttempt] = useState<TestAttempt | null>(null);

  const approvedResources = state.resources.filter((r) => r.status === 'Approved');
  const allSubjects = Array.from(new Set(Object.values(SUBJECTS_BY_DEPT).flat()));

  useEffect(() => {
    if (!activeTest || submittedAttempt) return;
    if (secondsLeft <= 0) {
      handleSubmitTest();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTest, submittedAttempt, secondsLeft]);

  if (!currentUser) return null;

  const handleStartGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setNotice('');
    setSubmittedAttempt(null);

    const selectedResource = approvedResources.find((r) => r.id === resourceId);
    const result = await generateMockTestWithAI({
      subject,
      semester,
      difficulty,
      questionCount,
      resource: selectedResource,
    });

    const newTest: MockTest = {
      id: `test-${Date.now()}`,
      title: `${subject} (${difficulty}) Mock Exam`,
      subject,
      semester,
      resourceId: selectedResource?.id,
      resourceTitle: selectedResource?.title,
      difficulty,
      durationMinutes,
      questions: result.questions,
      generatedBy: result.generatedBy,
      createdAt: new Date().toISOString(),
    };

    if (result.notice) setNotice(result.notice);
    setActiveTest(newTest);
    setAnswers(new Array(result.questions.length).fill(-1));
    setCurrentIndex(0);
    setSecondsLeft(durationMinutes * 60);
    setGenerating(false);
  };

  const handleSubmitTest = () => {
    if (!activeTest || submittedAttempt) return;

    let correctCount = 0;
    const topicMap = new Map<string, { topic: string; correct: number; total: number }>();

    activeTest.questions.forEach((q, idx) => {
      const isRight = answers[idx] === q.correctIndex;
      if (isRight) correctCount += 1;
      const prev = topicMap.get(q.topic) || { topic: q.topic, correct: 0, total: 0 };
      prev.total += 1;
      if (isRight) prev.correct += 1;
      topicMap.set(q.topic, prev);
    });

    const total = activeTest.questions.length;
    const percentage = Math.round((correctCount / Math.max(1, total)) * 100);
    const attempt: TestAttempt = {
      id: `att-${Date.now()}`,
      userId: currentUser.id,
      testId: activeTest.id,
      testTitle: activeTest.title,
      subject: activeTest.subject,
      score: correctCount,
      totalQuestions: total,
      percentage,
      timeSpentSeconds: activeTest.durationMinutes * 60 - secondsLeft,
      topicBreakdown: Array.from(topicMap.values()),
      answers,
      completedAt: new Date().toISOString(),
    };

    recordTestAttempt(attempt);
    setSubmittedAttempt(attempt);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // RESULTS VIEW
  if (activeTest && submittedAttempt) {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-blue-600">
              {activeTest.subject} · {activeTest.difficulty} ·{' '}
              {activeTest.generatedBy === 'gemini' ? 'Gemini AI Generated' : 'Demo Question Bank'}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Performance Report: {submittedAttempt.percentage}% ({submittedAttempt.score}/
              {submittedAttempt.totalQuestions})
            </h2>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              Completed in {Math.floor(submittedAttempt.timeSpentSeconds / 60)}m{' '}
              {submittedAttempt.timeSpentSeconds % 60}s · Weak topics synced to Exam Preparation
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTest(null);
              setSubmittedAttempt(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Mock Test</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {submittedAttempt.topicBreakdown.map((tb) => {
            const pct = Math.round((tb.correct / tb.total) * 100);
            return (
              <div key={tb.topic} className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs">
                <div className="text-xs text-slate-500">Topic Accuracy</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">{tb.topic}</div>
                <div
                  className={`font-mono text-lg font-bold mt-2 tabular-nums ${
                    pct < 70 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {pct}% ({tb.correct}/{tb.total})
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          {activeTest.questions.map((q, idx) => {
            const chosen = submittedAttempt.answers[idx];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900">
                    Q{idx + 1}. {q.question}
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" /> Incorrect
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isRightOpt = oIdx === q.correctIndex;
                    const isChosenOpt = oIdx === chosen;
                    return (
                      <div
                        key={oIdx}
                        className={`p-3 rounded-lg border text-xs ${
                          isRightOpt
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                            : isChosenOpt
                            ? 'bg-rose-50 border-rose-300 text-rose-900'
                            : 'bg-[#F8FBFF] border-blue-100 text-slate-700'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="text-xs text-slate-700 bg-[#F8FBFF] p-3 rounded-lg border border-blue-100">
                  <strong className="text-blue-700">Explanation:</strong> {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ACTIVE EXAM VIEW
  if (activeTest) {
    const q = activeTest.questions[currentIndex];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-blue-100 pb-4">
            <div>
              <div className="text-xs font-medium text-blue-600">
                {activeTest.subject} · Question {currentIndex + 1} of {activeTest.questions.length}
              </div>
              <h2 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                {activeTest.title}
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 font-mono text-sm font-semibold text-amber-800 tabular-nums">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          </div>

          {notice && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800">
              {notice}
            </div>
          )}

          <div>
            <div className="text-xs text-slate-500 mb-2">Topic: {q.topic}</div>
            <h3 className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
              {q.question}
            </h3>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[currentIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => prev.map((a, i) => (i === currentIndex ? idx : a)))
                  }
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-center gap-3 ${
                    selected
                      ? 'bg-blue-50 border-blue-600 text-blue-950 font-medium shadow-xs'
                      : 'bg-[#F8FBFF] hover:bg-blue-50/70 border-blue-100 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-blue-200 text-slate-700'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-blue-100">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-medium text-slate-700"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-2.5">
              {currentIndex < activeTest.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(activeTest.questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white"
                >
                  Submit Mock Test
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4 h-fit">
          <h3 className="font-display text-base font-semibold text-slate-900">Question Navigator</h3>
          <div className="grid grid-cols-5 gap-2">
            {activeTest.questions.map((item, idx) => {
              const answered = answers[idx] !== -1;
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 rounded-lg font-mono text-xs font-semibold border transition-colors tabular-nums ${
                    isCurrent
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : answered
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-[#F8FBFF] border-blue-100 text-slate-500 hover:border-blue-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleSubmitTest}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            Finish & Score Now
          </button>
        </div>
      </div>
    );
  }

  // GENERATOR SETUP VIEW
  const myAttempts = state.testAttempts.filter((a) => a.userId === currentUser.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          AI Mock Test Generator
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Generate custom MCQs from tutor-approved notes via Gemini AI, with verified demo question bank fallback.
        </p>

        <form onSubmit={handleStartGenerate} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mt-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                Subject
              </label>
              <select
                id="mt-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {allSubjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mt-sem" className="block text-xs font-medium text-slate-700 mb-1.5">
                Semester
              </label>
              <select
                id="mt-sem"
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mt-res" className="block text-xs font-medium text-slate-700 mb-1.5">
                Source Approved Resource (optional)
              </label>
              <select
                id="mt-res"
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                <option value="">All Approved {subject} Notes</option>
                {approvedResources
                  .filter((r) => r.subject === subject)
                  .map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="mt-diff" className="block text-xs font-medium text-slate-700 mb-1.5">
                Difficulty
              </label>
              <select
                id="mt-diff"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="mt-dur" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Duration (min)
                </label>
                <select
                  id="mt-dur"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  <option value={5}>5 min</option>
                  <option value={10}>10 min</option>
                  <option value={15}>15 min</option>
                </select>
              </div>
              <div>
                <label htmlFor="mt-cnt" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Questions
                </label>
                <select
                  id="mt-cnt"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  <option value={3}>3 MCQs</option>
                  <option value={4}>4 MCQs</option>
                  <option value={5}>5 MCQs</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold shadow-xs"
          >
            {generating ? <Sparkles className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{generating ? 'Generating MCQs...' : 'Start Timed Mock Test'}</span>
          </button>
        </form>
      </div>

      {/* Recent Attempts */}
      <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          Recent Test History
        </h3>
        {myAttempts.length === 0 ? (
          <p className="text-xs text-slate-500">
            No mock test attempts recorded yet. Launch a diagnostic test to calibrate your weak topics.
          </p>
        ) : (
          <div className="space-y-3">
            {myAttempts.map((att) => (
              <div
                key={att.id}
                className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{att.testTitle}</div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {att.score}/{att.totalQuestions} correct · {new Date(att.completedAt).toLocaleDateString()}
                  </div>
                </div>
                <span className="font-mono text-base font-bold text-blue-600 tabular-nums">
                  {att.percentage}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
