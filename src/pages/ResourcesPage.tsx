import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  History,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, SUBJECTS_BY_DEPT } from '../data/seedData';
import type { FileFormat, Resource, ResourceType } from '../types';
import { calculateResourceQualityScore, detectDuplicateResource } from '../utils/logic';

interface ResourcesPageProps {
  mode: 'explore' | 'upload' | 'my-resources' | 'file-approval' | 'all-resources';
}

const RESOURCE_TYPES: ResourceType[] = [
  'Lecture Notes',
  'Previous Year Question Paper',
  'Important Questions',
  'Lab Manual',
  'Slide Deck',
  'Cheat Sheet',
];

const SUPPORTED_FORMATS: FileFormat[] = ['PDF', 'PPT', 'PPTX', 'DOC', 'DOCX', 'TXT', 'PNG', 'JPG'];

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ mode }) => {
  const {
    state,
    currentUser,
    uploadResource,
    approveResource,
    rejectResource,
    downloadResource,
    toggleBookmark,
  } = useApp();

  // Table Filters & Sort
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState(mode === 'file-approval' ? 'Pending' : 'All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'downloads' | 'quality'>('recent');

  // Detail / Preview / Reject modals
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Resource | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionToast, setActionToast] = useState('');

  // Upload Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState(currentUser?.department || 'CSE');
  const [semester, setSemester] = useState(4);
  const [subject, setSubject] = useState(SUBJECTS_BY_DEPT[currentUser?.department || 'CSE']?.[0] || 'Operating Systems');
  const [topic, setTopic] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('Lecture Notes');
  const [format, setFormat] = useState<FileFormat>('PDF');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('1.8 MB');
  const [extractedText, setExtractedText] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(undefined);
  const [asVersionId, setAsVersionId] = useState('');
  const [uploadFeedback, setUploadFeedback] = useState<{ type: 'error' | 'success' | 'warning'; text: string } | null>(null);

  const isJunior = currentUser?.role === 'junior';

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    if (SUPPORTED_FORMATS.includes(ext as FileFormat)) {
      setFormat(ext as FileFormat);
    }

    if (file.type.startsWith('text/') || ext === 'TXT' || ext === 'MD') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setExtractedText(reader.result.slice(0, 6000));
        }
      };
      reader.readAsText(file);
    } else if (file.type.startsWith('image/') || ext === 'PNG' || ext === 'JPG') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setFileDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
      setExtractedText('');
    }
  };

  const duplicateMatch = useMemo(() => {
    if (!title && !fileName) return null;
    return detectDuplicateResource(title, subject, fileName, state.resources);
  }, [title, subject, fileName, state.resources]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadFeedback(null);
    if (!fileName.trim()) {
      setUploadFeedback({ type: 'error', text: 'Please select a study file or specify a file name.' });
      return;
    }

    const contentEnabled = extractedText.trim().length > 0;
    const res = uploadResource({
      title,
      description,
      department,
      semester,
      subject,
      topic,
      resourceType,
      format,
      fileName: fileName.trim(),
      fileSize,
      pageCount: Math.max(1, Math.ceil(extractedText.length / 400) || 8),
      extractedText: extractedText.trim(),
      contentSearchEnabled: contentEnabled,
      fileDataUrl,
      asNewVersionForId: asVersionId || undefined,
    });

    if (!res.ok) {
      setUploadFeedback({ type: 'error', text: res.error || 'Upload failed validation.' });
      return;
    }

    setUploadFeedback({
      type: res.duplicateFound ? 'warning' : 'success',
      text: res.duplicateFound
        ? `Uploaded as ${res.resource?.status}. Note: Similar file "${res.duplicateFound.title}" detected—tutors will check for duplicate.`
        : `Resource "${res.resource?.title}" submitted with status: ${res.resource?.status}.`,
    });
    setTitle('');
    setDescription('');
    setTopic('');
    setFileName('');
    setExtractedText('');
    setFileDataUrl(undefined);
    setAsVersionId('');
  };

  const visibleResources = useMemo(() => {
    const userId = currentUser?.id || '';
    let list = state.resources;
    if (isJunior || mode === 'explore') {
      list = list.filter((r) => r.status === 'Approved');
    } else if (mode === 'my-resources') {
      list = list.filter((r) => r.uploaderId === userId);
    }

    return list
      .filter((r) => {
        if (deptFilter !== 'All' && r.department !== deptFilter) return false;
        if (semFilter !== 'All' && String(r.semester) !== semFilter) return false;
        if (!isJunior && statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (onlyBookmarked && !r.bookmarkUserIds.includes(userId)) return false;
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const hit = `${r.title} ${r.subject} ${r.topic} ${r.uploaderName} ${r.format}`.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'downloads') return b.downloadCount - a.downloadCount;
        if (sortBy === 'quality') {
          return (
            calculateResourceQualityScore(b, state.feedbacks).score -
            calculateResourceQualityScore(a, state.feedbacks).score
          );
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [
    state.resources,
    state.feedbacks,
    isJunior,
    mode,
    currentUser?.id,
    deptFilter,
    semFilter,
    statusFilter,
    onlyBookmarked,
    searchTerm,
    sortBy,
  ]);

  if (!currentUser) return null;

  const handleDownload = (res: Resource) => {
    downloadResource(res.id);
    if (res.fileDataUrl) {
      const link = document.createElement('a');
      link.href = res.fileDataUrl;
      link.download = res.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      const content =
        res.extractedText ||
        `${res.title}\nSubject: ${res.subject} (Sem ${res.semester})\nUploaded by: ${res.uploaderName}\n\n${res.description}`;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${res.fileName.replace(/\.[^.]+$/, '')}_notes.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }
    setActionToast(`Downloaded "${res.title}"`);
  };

  if (mode === 'upload') {
    const myExisting = state.resources.filter((r) => r.uploaderId === currentUser.id);
    return (
      <div className="max-w-3xl space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Upload Study Material
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Supported formats: PDF, PPT, PPTX, DOC, DOCX, TXT, PNG, JPG. Submissions enter Tutor Review before becoming visible to juniors.
          </p>

          {uploadFeedback && (
            <div
              className={`mt-4 p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
                uploadFeedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : uploadFeedback.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadFeedback.text}</span>
            </div>
          )}

          {duplicateMatch && !asVersionId && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              Potential duplicate detected: <strong>{duplicateMatch.title}</strong> ({duplicateMatch.fileName}). You can link this upload as a new version below or adjust the title.
            </div>
          )}

          <form onSubmit={handleUploadSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="res-title" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Resource Title
                </label>
                <input
                  id="res-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Unit 4 Virtual Memory & Page Replacement Algorithms"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="res-dept" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Department
                </label>
                <select
                  id="res-dept"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setSubject(SUBJECTS_BY_DEPT[e.target.value]?.[0] || 'Operating Systems');
                  }}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="res-sem" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Semester
                </label>
                <select
                  id="res-sem"
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="res-subj" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Subject
                </label>
                <select
                  id="res-subj"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  {(SUBJECTS_BY_DEPT[department] || ['Operating Systems']).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="res-topic" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Topic
                </label>
                <input
                  id="res-topic"
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Virtual Memory & Paging"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="res-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Resource Type
                </label>
                <select
                  id="res-type"
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as ResourceType)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="res-version" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Version Option
                </label>
                <select
                  id="res-version"
                  value={asVersionId}
                  onChange={(e) => setAsVersionId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  <option value="">New standalone resource (v1)</option>
                  {myExisting.map((r) => (
                    <option key={r.id} value={r.id}>
                      Update "{r.title}" (v{r.version + 1})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="res-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Description (40+ chars recommended for Quality Score)
                </label>
                <textarea
                  id="res-desc"
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize units, solved examples, or exam relevance..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2 p-4 rounded-xl bg-[#F8FBFF] border border-dashed border-blue-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label htmlFor="res-file" className="block text-xs font-medium text-slate-800">
                      Choose Study File (PDF, PPT, PPTX, DOC, DOCX, TXT, Image)
                    </label>
                    <p className="text-xs text-slate-500 mt-0.5">
                      .txt files automatically enable full-text search & AI citation indexing
                    </p>
                  </div>
                  <input
                    id="res-file"
                    type="file"
                    accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.png,.jpg,.jpeg"
                    onChange={handleFileInput}
                    className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:text-xs file:font-semibold hover:file:bg-blue-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="res-filename" className="block text-[11px] text-slate-500 mb-1">
                      File Name (auto-filled or enter demo filename)
                    </label>
                    <input
                      id="res-filename"
                      type="text"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      placeholder="OS_Virtual_Memory_Unit4.pdf"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-format" className="block text-[11px] text-slate-500 mb-1">
                      Format
                    </label>
                    <select
                      id="res-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value as FileFormat)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    >
                      {SUPPORTED_FORMATS.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="res-extracted" className="block text-[11px] text-slate-500 mb-1">
                    Key Text Excerpt for Smart Search & AI Citations (optional — leave blank if scanned/binary)
                  </label>
                  <textarea
                    id="res-extracted"
                    rows={3}
                    value={extractedText}
                    onChange={(e) => setExtractedText(e.target.value)}
                    placeholder="[Page 1] Paste key definitions or notes text so MATE AI & Smart Search can index it..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Uploader: {currentUser.name} ({currentUser.role})
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Submit Resource</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {actionToast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <span>{actionToast}</span>
          <button
            type="button"
            onClick={() => setActionToast('')}
            aria-label="Dismiss notification"
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Sort Bar */}
      <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <input
            type="search"
            aria-label="Filter resources by title, subject, topic, or uploader"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by title, subject, topic, uploader..."
            className="w-full sm:w-64 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
          />

          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            aria-label="Filter by semester"
            value={semFilter}
            onChange={(e) => setSemFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={String(s)}>Sem {s}</option>
            ))}
          </select>

          {!isJunior && (
            <select
              aria-label="Filter by approval status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Incomplete">Incomplete</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isJunior && (
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                onlyBookmarked
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-blue-200 text-slate-700 hover:bg-blue-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Bookmarked</span>
            </button>
          )}

          <select
            aria-label="Sort resources"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'downloads' | 'quality')}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
          >
            <option value="recent">Sort: Newest</option>
            <option value="downloads">Sort: Most Downloaded</option>
            <option value="quality">Sort: Quality Score</option>
          </select>
        </div>
      </div>

      {/* Resource Table */}
      <div className="rounded-2xl bg-white border border-blue-100 shadow-xs overflow-hidden">
        {visibleResources.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-900">No resources matched your filters</p>
            <p className="text-xs text-slate-500 mt-1">
              {isJunior
                ? 'Only tutor-approved resources are visible to juniors.'
                : 'Adjust status or department filters to view submissions.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-blue-100 text-[11px] font-semibold text-slate-600 bg-blue-50/70">
                  <th className="py-3 px-4">Resource & Metadata</th>
                  <th className="py-3 px-4">Subject & Sem</th>
                  <th className="py-3 px-4">Uploader</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Quality</th>
                  <th className="py-3 px-4 text-right">Downloads</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100/80 text-sm">
                {visibleResources.map((r) => {
                  const qual = calculateResourceQualityScore(r, state.feedbacks);
                  const isBookmarked = r.bookmarkUserIds.includes(currentUser.id);
                  return (
                    <tr key={r.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-medium text-slate-900 truncate">{r.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {r.format} · {r.fileSize} · v{r.version} ·{' '}
                          {r.contentSearchEnabled ? 'Text indexed' : 'Content search disabled'}
                        </div>
                        {r.isDuplicateOf && (
                          <div className="text-[11px] text-amber-700 font-medium mt-0.5">
                            Duplicate flag detected
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="text-slate-800 font-medium">{r.subject}</div>
                        <div className="text-slate-500 mt-0.5">
                          {r.department} · Sem {r.semester} · {r.topic}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <div>{r.uploaderName}</div>
                        <div className="text-slate-400 mt-0.5 tabular-nums">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {r.status === 'Approved' && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                          </span>
                        )}
                        {r.status === 'Pending' && (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                            <AlertCircle className="w-3.5 h-3.5" /> Pending
                          </span>
                        )}
                        {r.status === 'Rejected' && (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        )}
                        {(r.status === 'Incomplete' || r.status === 'Failed') && (
                          <span className="text-slate-600 font-medium">{r.status}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold tabular-nums text-blue-700">
                        {qual.score}/100
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                        {r.downloadCount}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedResource(r)}
                            aria-label={`Inspect ${r.title}`}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {r.status === 'Approved' && (
                            <button
                              type="button"
                              onClick={() => handleDownload(r)}
                              aria-label={`Download ${r.title}`}
                              className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {isJunior && (
                            <button
                              type="button"
                              onClick={() => toggleBookmark(r.id)}
                              aria-label={`${isBookmarked ? 'Remove bookmark for' : 'Bookmark'} ${r.title}`}
                              className={`p-1.5 rounded-lg ${
                                isBookmarked
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {currentUser.role === 'tutor' && r.status !== 'Approved' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  approveResource(r.id);
                                  setActionToast(`Approved "${r.title}" and awarded +50 points to ${r.uploaderName}`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectTarget(r);
                                  setRejectReason('');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-medium"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resource Detail & Quality Score Modal */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-label={`Details for ${selectedResource.title}`}
        >
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-blue-100 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-blue-600">
                  {selectedResource.department} · Sem {selectedResource.semester} · {selectedResource.subject}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                  {selectedResource.title}
                </h3>
                <div className="text-xs text-slate-500 mt-1">
                  Uploaded by {selectedResource.uploaderName} · {selectedResource.fileName} ({selectedResource.fileSize})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                aria-label="Close resource detail"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-blue-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{selectedResource.description}</p>

            {selectedResource.rejectionReason && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>Rejection Reason:</strong> {selectedResource.rejectionReason}
              </div>
            )}

            {/* Transparent Quality Breakdown */}
            {(() => {
              const qual = calculateResourceQualityScore(selectedResource, state.feedbacks);
              return (
                <div className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <span>Resource Quality & Trust Score</span>
                    </div>
                    <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                      {qual.score}/100
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {qual.reasons.map((reason) => (
                      <div key={reason.label} className="text-xs p-2.5 rounded-lg bg-white border border-blue-100">
                        <div className="flex items-center justify-between font-medium text-slate-800">
                          <span>{reason.label}</span>
                          <span className="font-mono tabular-nums text-blue-700">
                            {reason.points}/{reason.maxPoints}
                          </span>
                        </div>
                        <div className="text-slate-500 mt-0.5">{reason.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Content / Text Preview */}
            <div className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100">
              <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Indexed Document Excerpt</span>
              </div>
              {selectedResource.contentSearchEnabled && selectedResource.extractedText ? (
                <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {selectedResource.extractedText}
                </pre>
              ) : (
                <p className="text-xs text-amber-700">
                  Content-based text extraction is not enabled for this {selectedResource.format} file. Metadata search remains active.
                </p>
              )}
              {selectedResource.fileDataUrl && (
                <img
                  src={selectedResource.fileDataUrl}
                  alt={selectedResource.title}
                  referrerPolicy="no-referrer"
                  className="mt-3 max-h-60 rounded-lg border border-blue-100 object-contain"
                />
              )}
            </div>

            {/* Version History */}
            {selectedResource.versions.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-500" />
                  <span>Version History</span>
                </div>
                <div className="space-y-1.5">
                  {selectedResource.versions.map((v) => (
                    <div
                      key={v.version}
                      className="text-xs text-slate-600 flex items-center justify-between px-3 py-2 rounded-lg bg-[#F8FBFF] border border-blue-100"
                    >
                      <span>
                        <strong className="text-slate-900">v{v.version}</strong> · {v.fileName} — {v.changelog}
                      </span>
                      <span className="font-mono tabular-nums">{v.fileSize}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              {selectedResource.status === 'Approved' && (
                <button
                  type="button"
                  onClick={() => handleDownload(selectedResource)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Notes</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal (Tutor) */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
          role="dialog"
          aria-label="Reject resource submission"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 shadow-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Reject Resource Submission
            </h3>
            <p className="text-xs text-slate-600">
              Provide a clear reason so {rejectTarget.uploaderName} can revise and re-submit "{rejectTarget.title}".
            </p>
            <div>
              <label htmlFor="reject-reason" className="block text-xs font-medium text-slate-700 mb-1.5">
                Rejection Reason
              </label>
              <textarea
                id="reject-reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g., Missing solved numericals or outdated syllabus unit..."
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  rejectResource(rejectTarget.id, rejectReason);
                  setActionToast(`Rejected "${rejectTarget.title}" with feedback.`);
                  setRejectTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
