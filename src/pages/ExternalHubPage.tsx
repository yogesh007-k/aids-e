import React, { useState } from 'react';
import { CheckCircle2, ExternalLink as ExternalIcon, Globe, Plus, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, SUBJECTS_BY_DEPT } from '../data/seedData';
import type { ExternalLinkCategory } from '../types';

interface ExternalHubPageProps {
  mode: 'hub' | 'tutor-approval';
}

const CATEGORIES: ExternalLinkCategory[] = [
  'YouTube Video',
  'Documentation',
  'Online Course',
  'Tutorial',
  'Educational Website',
];

export const ExternalHubPage: React.FC<ExternalHubPageProps> = ({ mode }) => {
  const { state, currentUser, submitExternalLink, moderateExternalLink } = useApp();
  const [showSubmit, setShowSubmit] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState<ExternalLinkCategory>('YouTube Video');
  const [department, setDepartment] = useState(currentUser?.department || 'CSE');
  const [semester, setSemester] = useState(currentUser?.semester || 4);
  const [subject, setSubject] = useState('Operating Systems');
  const [description, setDescription] = useState('');
  const [toast, setToast] = useState('');

  if (!currentUser) return null;

  const visibleLinks = state.externalLinks.filter((l) => {
    if (mode === 'tutor-approval') return true;
    if (currentUser.role === 'junior') return l.status === 'Approved';
    return l.status === 'Approved' || l.submittedById === currentUser.id;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    submitExternalLink({
      title: title.trim(),
      url: url.trim(),
      website: website.trim() || new URL(url.startsWith('http') ? url : `https://${url}`).hostname,
      category,
      department,
      semester,
      subject,
      description: description.trim(),
    });
    setToast(
      currentUser.role === 'tutor'
        ? 'External resource published immediately.'
        : 'Submitted for tutor verification before juniors can view it.'
    );
    setShowSubmit(false);
    setTitle('');
    setUrl('');
    setWebsite('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {mode === 'tutor-approval'
              ? 'External Learning Link Supervision'
              : 'Curated External Learning Resource Hub'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {mode === 'tutor-approval'
              ? 'Approve or reject YouTube lectures, official docs, and MOOCs submitted by seniors.'
              : 'Verified YouTube lectures, documentation, online courses, and interactive visualizers.'}
          </p>
        </div>

        {(currentUser.role === 'senior' || currentUser.role === 'tutor') && (
          <button
            type="button"
            onClick={() => setShowSubmit((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Submit External Link</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {toast}
        </div>
      )}

      {showSubmit && (
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-slate-900">
            Submit Curated Educational Link
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resource Title"
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <input
              type="text"
              required
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Website / Channel (e.g., MIT OCW, YouTube)"
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExternalLinkCategory)}
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            >
              {(SUBJECTS_BY_DEPT[department] || ['Operating Systems']).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why is this link helpful for students?"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSubmit(false)}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
            >
              Submit Link
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleLinks.map((link) => (
          <div
            key={link.id}
            className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-600 font-medium">
                  {link.website} · {link.category} · {link.subject}
                </span>
                <span
                  className={
                    link.status === 'Approved'
                      ? 'text-emerald-700 font-semibold'
                      : link.status === 'Rejected'
                      ? 'text-rose-700 font-semibold'
                      : 'text-amber-700 font-semibold'
                  }
                >
                  {link.status}
                </span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 mt-1.5 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{link.title}</span>
              </h3>
              <p className="text-xs text-slate-600 mt-1.5">{link.description}</p>
              <div className="text-[11px] text-slate-500 mt-2">
                Submitted by {link.submittedByName} · {link.department} Sem {link.semester}
              </div>
            </div>

            <div className="pt-3 border-t border-blue-100 flex items-center justify-between gap-2">
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Visit Resource</span>
                <ExternalIcon className="w-3.5 h-3.5" />
              </a>

              {currentUser.role === 'tutor' && link.status === 'Pending' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moderateExternalLink(link.id, 'Approved')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => moderateExternalLink(link.id, 'Rejected', 'Broken or off-syllabus link')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-medium"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
