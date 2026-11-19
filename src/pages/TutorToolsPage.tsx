import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Megaphone,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, SUBJECTS_BY_DEPT } from '../data/seedData';
import type { ResourceType } from '../types';
import { calculateResourceQualityScore, computeMissingResourceReport } from '../utils/logic';

interface TutorToolsPageProps {
  mode: 'missing-monitor' | 'resource-quality' | 'student-analytics' | 'announcements';
}

const RESOURCE_TYPES: ResourceType[] = [
  'Lecture Notes',
  'Previous Year Question Paper',
  'Important Questions',
  'Lab Manual',
  'Slide Deck',
  'Cheat Sheet',
];

export const TutorToolsPage: React.FC<TutorToolsPageProps> = ({ mode }) => {
  const {
    state,
    currentUser,
    addExpectedResource,
    removeExpectedResource,
    publishAnnouncement,
  } = useApp();

  // Expected Resource form
  const [department, setDepartment] = useState('CSE');
  const [semester, setSemester] = useState(4);
  const [subject, setSubject] = useState('Operating Systems');
  const [topic, setTopic] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('Lecture Notes');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annDept, setAnnDept] = useState('All Departments');
  const [annPriority, setAnnPriority] = useState<'Normal' | 'Important' | 'Exam Alert'>('Important');
  const [annToast, setAnnToast] = useState('');

  if (!currentUser) return null;

  if (mode === 'missing-monitor') {
    const report = computeMissingResourceReport(state.expectedResources, state.resources);

    const handleAddExpected = (e: React.FormEvent) => {
      e.preventDefault();
      if (!topic.trim()) return;
      addExpectedResource({
        department,
        semester,
        subject,
        topic: topic.trim(),
        resourceType,
      });
      setTopic('');
    };

    return (
      <div className="space-y-6">
        {/* Completion Overview */}
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600" />
                <span>Smart Missing File Alert & Syllabus Checklist</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Only resources explicitly added to this Tutor Expected Checklist are tracked as missing or pending.
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-3xl font-bold text-blue-600 tabular-nums">
                {report.completionPercentage}%
              </div>
              <div className="text-xs text-slate-500 tabular-nums">
                {report.approvedCount}/{report.totalExpected} checklist items approved
              </div>
            </div>
          </div>

          <div className="w-full bg-blue-50 h-2.5 rounded-full overflow-hidden border border-blue-100">
            <div
              className="bg-blue-600 h-full transition-all"
              style={{ width: `${report.completionPercentage}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            {[
              { label: 'Approved', count: report.approvedCount, color: 'text-emerald-700' },
              { label: 'Pending Review', count: report.pendingCount, color: 'text-amber-700' },
              { label: 'Missing', count: report.missingCount, color: 'text-rose-700' },
              { label: 'Rejected', count: report.rejectedCount, color: 'text-rose-600' },
              { label: 'Incomplete', count: report.incompleteCount, color: 'text-slate-700' },
            ].map((stat) => (
              <div key={stat.label} className="p-3 rounded-xl bg-[#F8FBFF] border border-blue-100">
                <div className="text-slate-500">{stat.label}</div>
                <div className={`font-mono text-lg font-bold mt-0.5 tabular-nums ${stat.color}`}>
                  {stat.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Expected Checklist Form */}
        <form
          onSubmit={handleAddExpected}
          className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-slate-900">
            Add Expected Subject Resource to Checklist
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select
              aria-label="Checklist department"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setSubject(SUBJECTS_BY_DEPT[e.target.value]?.[0] || 'Operating Systems');
              }}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              aria-label="Checklist semester"
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Sem {s}</option>
              ))}
            </select>

            <select
              aria-label="Checklist subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {(SUBJECTS_BY_DEPT[department] || ['Operating Systems']).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <input
              type="text"
              required
              aria-label="Expected topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (e.g., Disk Scheduling)"
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />

            <select
              aria-label="Expected resource type"
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value as ResourceType)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expected Resource</span>
          </button>
        </form>

        {/* Checklist Comparison Table */}
        <div className="rounded-2xl bg-white border border-blue-100 shadow-xs overflow-hidden">
          {report.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No expected resources configured yet. Add a checklist item above to begin tracking.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-blue-100 text-[11px] font-semibold text-slate-600 bg-blue-50/70">
                  <th className="py-3 px-4">Subject & Topic</th>
                  <th className="py-3 px-4">Dept / Sem</th>
                  <th className="py-3 px-4">Resource Type</th>
                  <th className="py-3 px-4">Coverage State</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 text-sm">
                {report.items.map(({ expected, state: covState, matchedResource }) => (
                  <tr key={expected.id} className="hover:bg-blue-50/40">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{expected.topic}</div>
                      <div className="text-xs text-slate-500">{expected.subject}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {expected.department} · Sem {expected.semester}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{expected.resourceType}</td>
                    <td className="py-3 px-4 text-xs">
                      {covState === 'Approved' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Covered ({matchedResource?.uploaderName})
                        </span>
                      )}
                      {covState === 'Pending' && (
                        <span className="text-amber-700 font-medium">Pending Approval</span>
                      )}
                      {(covState === 'Missing' || covState === 'Rejected' || covState === 'Incomplete') && (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                          <AlertCircle className="w-3.5 h-3.5" /> {covState}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => removeExpectedResource(expected.id)}
                        aria-label={`Remove ${expected.topic} from expected checklist`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'resource-quality') {
    return (
      <div className="space-y-5">
        <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs">
          <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span>Resource Quality & Trust Score Audit</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Scores are deterministically derived from tutor approval, description completeness, metadata accuracy, student reviews, text readability, and reported issues.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.resources.map((r) => {
            const qual = calculateResourceQualityScore(r, state.feedbacks);
            return (
              <div key={r.id} className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      {r.subject} · {r.status} · By {r.uploaderName}
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                      {r.title}
                    </h3>
                  </div>
                  <div className="font-mono text-xl font-bold text-blue-600 tabular-nums shrink-0">
                    {qual.score}/100
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {qual.reasons.map((reason) => (
                    <div key={reason.label} className="p-2 rounded-lg bg-[#F8FBFF] border border-blue-100">
                      <div className="flex justify-between text-slate-700">
                        <span className="truncate">{reason.label}</span>
                        <span className="font-mono font-semibold tabular-nums text-blue-600">
                          {reason.points}/{reason.maxPoints}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'student-analytics') {
    const subjectStats = Array.from(
      new Set(state.resources.map((r) => r.subject))
    ).map((subj) => {
      const items = state.resources.filter((r) => r.subject === subj);
      const downloads = items.reduce((sum, r) => sum + r.downloadCount, 0);
      const doubtsCount = state.doubts.filter((d) => d.subject === subj).length;
      return { subject: subj, uploads: items.length, downloads, doubtsCount };
    });
    const maxDownloads = Math.max(1, ...subjectStats.map((s) => s.downloads));

    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Subject Engagement & Download Activity</span>
          </h2>
          <div className="space-y-3">
            {subjectStats.map((stat) => (
              <div key={stat.subject} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-900">{stat.subject}</span>
                  <span className="text-slate-500 font-mono tabular-nums">
                    {stat.downloads} downloads · {stat.uploads} files · {stat.doubtsCount} doubts
                  </span>
                </div>
                <div className="w-full bg-blue-50 h-3 rounded-full overflow-hidden border border-blue-100">
                  <div
                    className="bg-blue-600 h-full rounded-full"
                    style={{ width: `${Math.round((stat.downloads / maxDownloads) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Senior Contribution Summary
          </h3>
          <div className="divide-y divide-blue-100 text-sm">
            {state.users
              .filter((u) => u.role === 'senior')
              .map((s) => {
                const approvedUploads = state.resources.filter(
                  (r) => r.uploaderId === s.id && r.status === 'Approved'
                ).length;
                const replies = state.doubts.reduce(
                  (sum, d) => sum + d.replies.filter((rep) => rep.authorId === s.id).length,
                  0
                );
                return (
                  <div key={s.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-500">
                        {s.department} Sem {s.semester}
                      </div>
                    </div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums">
                      {approvedUploads} approved · {replies} doubt replies ·{' '}
                      <span className="text-blue-600 font-semibold">{s.points} pts</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  }

  // ANNOUNCEMENTS
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!annTitle.trim() || !annMsg.trim()) return;
          publishAnnouncement({
            title: annTitle.trim(),
            message: annMsg.trim(),
            department: annDept,
            priority: annPriority,
          });
          setAnnToast('Announcement published and pushed to all student notifications.');
          setAnnTitle('');
          setAnnMsg('');
        }}
        className="lg:col-span-5 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4 h-fit"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-blue-600" />
          <span>Publish Campus Announcement</span>
        </h2>

        {annToast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {annToast}
          </div>
        )}

        <div>
          <label htmlFor="ann-title" className="block text-xs font-medium text-slate-700 mb-1">
            Title
          </label>
          <input
            id="ann-title"
            type="text"
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="e.g., Unit 4 OS Viva Schedule & Notes Deadline"
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ann-dept" className="block text-xs font-medium text-slate-700 mb-1">
              Target Department
            </label>
            <select
              id="ann-dept"
              value={annDept}
              onChange={(e) => setAnnDept(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              <option value="All Departments">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ann-prio" className="block text-xs font-medium text-slate-700 mb-1">
              Priority
            </label>
            <select
              id="ann-prio"
              value={annPriority}
              onChange={(e) => setAnnPriority(e.target.value as 'Normal' | 'Important' | 'Exam Alert')}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              <option value="Normal">Normal</option>
              <option value="Important">Important</option>
              <option value="Exam Alert">Exam Alert</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="ann-msg" className="block text-xs font-medium text-slate-700 mb-1">
            Message
          </label>
          <textarea
            id="ann-msg"
            rows={4}
            required
            value={annMsg}
            onChange={(e) => setAnnMsg(e.target.value)}
            placeholder="Write announcement details..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
        >
          Publish Announcement
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          Published Announcements ({state.announcements.length})
        </h3>
        {state.announcements.map((ann) => (
          <div key={ann.id} className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-blue-600 font-semibold">
                {ann.priority} · {ann.department}
              </span>
              <span className="text-slate-500 tabular-nums">
                {new Date(ann.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="font-display text-base font-semibold text-slate-900">{ann.title}</div>
            <p className="text-xs text-slate-600 leading-relaxed">{ann.message}</p>
            <div className="text-[11px] text-slate-500">By {ann.authorName}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
