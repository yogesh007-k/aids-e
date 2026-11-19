import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  HelpCircle,
  Megaphone,
  MessageSquare,
  Mic,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ActivePage } from '../context/AppContext';
import {
  calculateResourceQualityScore,
  computeMissingResourceReport,
  computeSmartStudyMatches,
  computeWeakTopics,
} from '../utils/logic';

interface QuickActionItem {
  id: string;
  label: string;
  description: string;
  targetPage: ActivePage;
  icon: React.ComponentType<{ className?: string }>;
  gradientClass: string;
}

const QuickActionsGrid: React.FC<{
  actions: QuickActionItem[];
  onNavigate: (page: ActivePage) => void;
}> = ({ actions, onNavigate }) => (
  <section aria-labelledby="quick-actions-heading" className="space-y-3">
    <div className="flex items-center justify-between">
      <h3 id="quick-actions-heading" className="font-display text-base font-semibold text-slate-900">
        Quick Actions
      </h3>
      <span className="text-xs text-slate-500">Jump straight into core tasks</span>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            onClick={() => onNavigate(action.targetPage)}
            className={`group relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br ${action.gradientClass} text-left shadow-md hover:shadow-lg hover:brightness-105 active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-blue-700`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform shrink-0 mt-1" />
            </div>
            <div className="mt-4">
              <div className="font-display text-base font-bold text-white leading-snug">
                {action.label}
              </div>
              <p className="text-xs text-white/90 mt-1 leading-relaxed">
                {action.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  </section>
);

export const DashboardPage: React.FC = () => {
  const { state, currentUser, setActivePage } = useApp();
  if (!currentUser) return null;

  const approvedResources = state.resources.filter((r) => r.status === 'Approved');
  const pendingResources = state.resources.filter((r) => r.status === 'Pending');
  const missingReport = computeMissingResourceReport(state.expectedResources, state.resources);
  const weakTopics = computeWeakTopics(state.testAttempts, currentUser.id);
  const studyMatches = computeSmartStudyMatches(
    currentUser,
    state.users,
    state.resources,
    state.testAttempts,
    state.doubts
  );

  // JUNIOR DASHBOARD
  if (currentUser.role === 'junior') {
    const userAttempts = state.testAttempts.filter((a) => a.userId === currentUser.id);
    const avgScore =
      userAttempts.length > 0
        ? Math.round(userAttempts.reduce((s, a) => s + a.percentage, 0) / userAttempts.length)
        : 0;
    const bookmarkedCount = approvedResources.filter((r) =>
      r.bookmarkUserIds.includes(currentUser.id)
    ).length;
    const activeRoadmap = state.roadmaps.find((r) => r.userId === currentUser.id);
    const completedTopics = activeRoadmap ? activeRoadmap.steps.filter((s) => s.completed).length : 0;
    const totalTopics = activeRoadmap ? activeRoadmap.steps.length : 0;
    const nextExam = state.examDates[0];
    const daysLeft = nextExam
      ? Math.max(
          0,
          Math.ceil((new Date(nextExam.dateISO).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        )
      : 10;

    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600">
              {currentUser.department} · Semester {currentUser.semester} · Learning Goal: {currentUser.learningGoal || 'Exam Mastery'}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 mt-1">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore {approvedResources.length} tutor-verified resources, practice timed mock tests, or ask MATE AI in English, Tamil, or Tanglish.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActivePage('ask-doubt')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Ask a Doubt
            </button>
            <button
              type="button"
              onClick={() => setActivePage('mock-tests')}
              className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Take Mock Test
            </button>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <QuickActionsGrid
          onNavigate={setActivePage}
          actions={[
            {
              id: 'ask-ai-doubt',
              label: 'Ask AI Doubt',
              description: 'Get grounded step-by-step answers in EN, TA, or Tanglish',
              targetPage: 'ask-doubt',
              icon: HelpCircle,
              gradientClass: 'from-blue-600 to-indigo-700 border border-blue-700/20',
            },
            {
              id: 'book-mentorship',
              label: 'Book Mentorship',
              description: 'Schedule 1-on-1 doubt solving with verified seniors',
              targetPage: 'mentorship',
              icon: Users,
              gradientClass: 'from-violet-600 to-purple-700 border border-violet-700/20',
            },
            {
              id: 'take-mock-test',
              label: 'Take Mock Test',
              description: 'Run timed MCQs & detect weak exam topics automatically',
              targetPage: 'mock-tests',
              icon: ClipboardCheck,
              gradientClass: 'from-emerald-700 to-teal-800 border border-emerald-800/20',
            },
            {
              id: 'mate-ai-voice',
              label: 'MATE AI Companion',
              description: 'Use voice or text commands to study notes hands-free',
              targetPage: 'mate-ai',
              icon: Mic,
              gradientClass: 'from-amber-700 to-orange-800 border border-amber-800/20',
            },
          ]}
        />

        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Approved Resources</span>
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {approvedResources.length}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">{bookmarkedCount} bookmarked</div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Mock Test Average</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {userAttempts.length > 0 ? `${avgScore}%` : '—'}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              {userAttempts.length} attempt(s) logged
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Roadmap Progress</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {completedTopics}/{totalTopics || 0}
            </div>
            <div className="text-xs text-slate-500 mt-1">Topics completed</div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Next Exam Countdown</span>
              <CalendarClock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {daysLeft} days
            </div>
            <div className="text-xs text-slate-500 mt-1 truncate">
              {nextExam ? nextExam.subject : 'No exams scheduled'}
            </div>
          </div>
        </div>

        {/* Smart Study Match & Weak Topic Alert */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Smart Study Match — Recommended Resources
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Matched using your department, semester, doubts, and mock-test performance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('resources')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                <span>Explore all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {studyMatches.recommendedResources.map(({ resource, reasons }) => (
                <div
                  key={resource.id}
                  className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500">
                      {resource.subject} · {resource.resourceType} · {resource.format}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                      {resource.title}
                    </div>
                    <div className="text-xs text-blue-700 mt-1">
                      Why matched: {reasons.join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage('resources')}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold shrink-0"
                  >
                    Open Notes
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Smart Mentor Matches
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Seniors aligned with your subjects and weak topics
              </p>
              <div className="space-y-3">
                {studyMatches.recommendedMentors.map(({ mentor, reasons }) => (
                  <div
                    key={mentor.id}
                    className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">{mentor.name}</div>
                      <div className="text-xs text-slate-500">{mentor.availability}</div>
                      <div className="text-xs text-blue-700 mt-1">{reasons[0]}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePage('mentorship')}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shrink-0"
                    >
                      Book
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Weak-Topic Radar (From Quiz Results)
                </h3>
                <button
                  type="button"
                  onClick={() => setActivePage('exam-prep')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Command Centre
                </button>
              </div>
              {weakTopics.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No weak topics (&lt;70%) detected yet. Complete mock tests to calibrate your study plan.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {weakTopics.map((wt) => (
                    <div
                      key={`${wt.subject}-${wt.topic}`}
                      className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-medium text-slate-900">{wt.topic}</div>
                        <div className="text-xs text-slate-600">{wt.subject}</div>
                      </div>
                      <span className="text-xs font-mono font-semibold text-amber-800 tabular-nums">
                        {wt.accuracyPercent}% accuracy
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SENIOR DASHBOARD
  if (currentUser.role === 'senior') {
    const myResources = state.resources.filter((r) => r.uploaderId === currentUser.id);
    const myApproved = myResources.filter((r) => r.status === 'Approved').length;
    const myPending = myResources.filter((r) => r.status === 'Pending').length;
    const openDoubts = state.doubts.filter(
      (d) => d.status === 'Open' || d.routedToUserId === currentUser.id
    );
    const myBookings = state.bookings.filter((b) => b.seniorId === currentUser.id);
    const pendingBookings = myBookings.filter((b) => b.status === 'Pending');

    const rankedSeniors = [...state.users]
      .filter((u) => u.role !== 'tutor')
      .sort((a, b) => b.points - a.points);
    const myRank = rankedSeniors.findIndex((u) => u.id === currentUser.id) + 1;

    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600">
              Senior Mentor & Contributor · {currentUser.department} Sem {currentUser.semester}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 mt-1">
              Welcome, {currentUser.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Availability: {currentUser.availability}. You have {pendingBookings.length} pending mentorship request(s) and {openDoubts.length} student doubt(s) to review.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActivePage('upload-resource')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Resource</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('student-doubts')}
              className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Answer Doubts
            </button>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <QuickActionsGrid
          onNavigate={setActivePage}
          actions={[
            {
              id: 'upload-resource',
              label: 'Upload Resource',
              description: 'Share notes, PYQs & slides with auto duplicate checks',
              targetPage: 'upload-resource',
              icon: Upload,
              gradientClass: 'from-blue-600 to-indigo-700 border border-blue-700/20',
            },
            {
              id: 'answer-doubts',
              label: 'Answer Doubts',
              description: 'Reply to routed junior questions & earn verified points',
              targetPage: 'student-doubts',
              icon: HelpCircle,
              gradientClass: 'from-violet-600 to-purple-700 border border-violet-700/20',
            },
            {
              id: 'manage-mentorship',
              label: 'Mentorship Requests',
              description: 'Accept, reschedule & host 1-on-1 junior sessions',
              targetPage: 'mentorship-requests',
              icon: Users,
              gradientClass: 'from-emerald-700 to-teal-800 border border-emerald-800/20',
            },
            {
              id: 'doubt-circle',
              label: 'Campus Doubt Circle',
              description: 'Join active peer discussions & share study tips',
              targetPage: 'doubt-circle',
              icon: MessageSquare,
              gradientClass: 'from-amber-700 to-orange-800 border border-amber-800/20',
            },
          ]}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Verified Points</span>
              <Award className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {currentUser.points}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              Leaderboard Rank #{myRank || 1}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>My Resources</span>
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {myResources.length}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              {myApproved} approved · {myPending} pending
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Routed Doubts</span>
              <HelpCircle className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {openDoubts.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">Awaiting / active threads</div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Mentorship Requests</span>
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
              {myBookings.length}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              {pendingBookings.length} pending action
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Missing Syllabus Requests Needed
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('upload-resource')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Upload now
              </button>
            </div>
            <div className="space-y-3">
              {missingReport.items
                .filter((i) => i.state === 'Missing' || i.state === 'Rejected')
                .slice(0, 4)
                .map((item) => (
                  <div
                    key={item.expected.id}
                    className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {item.expected.subject} — {item.expected.topic}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.expected.department} · Sem {item.expected.semester} · {item.expected.resourceType}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-amber-700 shrink-0">
                      {item.state}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Recent Student Feedback on Your Notes
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('feedback')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {state.feedbacks
                .filter((fb) => myResources.some((r) => r.id === fb.resourceId))
                .slice(0, 4)
                .map((fb) => (
                  <div key={fb.id} className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{fb.userName}</span>
                      <span className="font-mono font-semibold text-amber-700 tabular-nums">{fb.rating}/5 ★</span>
                    </div>
                    <div className="text-sm font-medium text-slate-900 mt-1 truncate">
                      {fb.resourceTitle}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{fb.comment}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TUTOR DASHBOARD
  const pendingLinks = state.externalLinks.filter((l) => l.status === 'Pending');
  const flaggedDoubts = state.doubts.filter((d) => d.reported);
  const avgQuality =
    state.resources.length > 0
      ? Math.round(
          state.resources.reduce(
            (sum, r) => sum + calculateResourceQualityScore(r, state.feedbacks).score,
            0
          ) / state.resources.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Faculty Coordinator · Academic Governance Console
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-950 mt-1">
            Welcome, {currentUser.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {pendingResources.length} resource file(s) awaiting approval · {pendingLinks.length} external link(s) pending · {missingReport.missingCount} checklist gap(s) detected.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('file-approval')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Review File Queue ({pendingResources.length})
          </button>
          <button
            type="button"
            onClick={() => setActivePage('missing-monitor')}
            className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Missing File Monitor
          </button>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <QuickActionsGrid
        onNavigate={setActivePage}
        actions={[
          {
            id: 'review-approvals',
            label: 'Approve Uploads',
            description: 'Inspect pending files, version logs & approve or reject',
            targetPage: 'file-approval',
            icon: FileCheck2,
            gradientClass: 'from-blue-600 to-indigo-700 border border-blue-700/20',
          },
          {
            id: 'missing-monitor',
            label: 'Missing File Monitor',
            description: 'Track syllabus checklist gaps & request missing notes',
            targetPage: 'missing-monitor',
            icon: ClipboardCheck,
            gradientClass: 'from-amber-700 to-orange-800 border border-amber-800/20',
          },
          {
            id: 'tutor-upload',
            label: 'Upload Resource',
            description: 'Publish official faculty-verified notes & PYQ packs',
            targetPage: 'upload-resource',
            icon: Upload,
            gradientClass: 'from-emerald-700 to-teal-800 border border-emerald-800/20',
          },
          {
            id: 'publish-announcement',
            label: 'Announcements',
            description: 'Broadcast exam updates & urgent campus alerts',
            targetPage: 'announcements',
            icon: Megaphone,
            gradientClass: 'from-violet-600 to-purple-700 border border-violet-700/20',
          },
        ]}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pending File Approvals</span>
            <ClipboardCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
            {pendingResources.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {pendingLinks.length} external links queued
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Checklist Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
            {missingReport.completionPercentage}%
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {missingReport.missingCount} missing item(s)
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Avg Quality Score</span>
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
            {avgQuality}/100
          </div>
          <div className="text-xs text-slate-500 mt-1">Across {state.resources.length} files</div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Moderation Alerts</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-950 mt-2 tabular-nums">
            {flaggedDoubts.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Flagged forum threads</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Pending Resource Submissions
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('file-approval')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Open queue
            </button>
          </div>
          {pendingResources.length === 0 ? (
            <p className="text-sm text-slate-500">All submitted files have been reviewed.</p>
          ) : (
            <div className="space-y-3">
              {pendingResources.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{r.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {r.uploaderName} · {r.subject} · {r.format}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage('file-approval')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Top Senior Contributors
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('student-analytics')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Analytics
            </button>
          </div>
          <div className="space-y-3">
            {state.users
              .filter((u) => u.role === 'senior')
              .sort((a, b) => b.points - a.points)
              .map((senior) => (
                <div
                  key={senior.id}
                  className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{senior.name}</div>
                    <div className="text-xs text-slate-500">
                      {senior.department} · Sem {senior.semester}
                    </div>
                  </div>
                  <div className="text-sm font-mono font-semibold text-blue-700 tabular-nums">
                    {senior.points} pts
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
