import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const FeedbackPage: React.FC = () => {
  const { state, currentUser, addFeedback, moderateFeedback } = useApp();

  const approvedResources = state.resources.filter((r) => r.status === 'Approved');
  const [resourceId, setResourceId] = useState(approvedResources[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [isIssueReport, setIsIssueReport] = useState(false);
  const [issueType, setIssueType] = useState<'Incorrect Content' | 'Outdated Syllabus' | 'Formatting Issue' | 'Other'>('Incorrect Content');
  const [toast, setToast] = useState('');

  if (!currentUser) return null;

  const effectiveResourceId = approvedResources.some((r) => r.id === resourceId)
    ? resourceId
    : approvedResources[0]?.id || '';

  const myUploadedIds = new Set(
    state.resources.filter((r) => r.uploaderId === currentUser.id).map((r) => r.id)
  );

  const visibleFeedbacks = state.feedbacks.filter((fb) => {
    if (currentUser.role === 'senior') return myUploadedIds.has(fb.resourceId);
    if (currentUser.role === 'junior') return fb.moderatedStatus !== 'Hidden';
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveResourceId || !comment.trim()) return;
    addFeedback({
      resourceId: effectiveResourceId,
      rating,
      comment,
      suggestion,
      isIssueReport,
      issueType: isIssueReport ? issueType : undefined,
    });
    setToast('Feedback submitted! Resource quality score and contributor ratings updated.');
    setComment('');
    setSuggestion('');
    setIsIssueReport(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {currentUser.role === 'junior' && (
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs h-fit">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Rate & Review Study Materials
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Your ratings directly shape Resource Quality Scores and help seniors improve notes.
          </p>

          {toast && (
            <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="fb-res" className="block text-xs font-medium text-slate-700 mb-1">
                Approved Resource
              </label>
              <select
                id="fb-res"
                value={effectiveResourceId}
                onChange={(e) => setResourceId(e.target.value)}
                disabled={approvedResources.length === 0}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {approvedResources.length === 0 ? (
                  <option value="">No approved resources yet</option>
                ) : (
                  approvedResources.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">Rating (1–5 Stars)</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setRating(star)}
                    className={`p-2 rounded-lg border transition-colors ${
                      star <= rating
                        ? 'bg-amber-50 border-amber-300 text-amber-500'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                ))}
                <span className="ml-2 text-xs font-mono font-semibold text-slate-700 tabular-nums">{rating}/5</span>
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-medium text-slate-700 mb-1">
                Review Comment
              </label>
              <textarea
                id="fb-comment"
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What helped you understand the topic?"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="fb-sugg" className="block text-xs font-medium text-slate-700 mb-1">
                Improvement Suggestion (optional)
              </label>
              <input
                id="fb-sugg"
                type="text"
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="e.g., Add one more solved PYQ trace"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                id="fb-issue"
                type="checkbox"
                checked={isIssueReport}
                onChange={(e) => setIsIssueReport(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <label htmlFor="fb-issue" className="text-xs font-medium text-amber-800">
                Report incorrect or outdated content
              </label>
            </div>

            {isIssueReport && (
              <select
                aria-label="Issue category"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as typeof issueType)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                <option value="Incorrect Content">Incorrect Content</option>
                <option value="Outdated Syllabus">Outdated Syllabus</option>
                <option value="Formatting Issue">Formatting Issue</option>
                <option value="Other">Other</option>
              </select>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
            >
              Submit Feedback
            </button>
          </form>
        </div>
      )}

      <div className={`${currentUser.role === 'junior' ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
        <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {currentUser.role === 'senior'
                ? 'Feedback on Your Uploaded Resources'
                : currentUser.role === 'tutor'
                ? 'Feedback & Issue Moderation Centre'
                : 'Recent Peer Resource Reviews'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {visibleFeedbacks.length} review(s) recorded
            </p>
          </div>
        </div>

        {visibleFeedbacks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-blue-100 shadow-xs text-center text-sm text-slate-500">
            No feedback entries found yet.
          </div>
        ) : (
          visibleFeedbacks.map((fb) => (
            <div
              key={fb.id}
              className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">{fb.resourceTitle}</span>
                  <span className="text-slate-500"> · by {fb.userName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-amber-600 tabular-nums">{fb.rating}/5 ★</span>
                  <span className="text-slate-500">{fb.moderatedStatus}</span>
                </div>
              </div>

              <p className="text-sm text-slate-700">{fb.comment}</p>
              {fb.suggestion && (
                <p className="text-xs text-blue-700 font-medium">Suggestion: {fb.suggestion}</p>
              )}

              {fb.isIssueReport && (
                <div className="text-xs text-rose-700 flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Reported issue: {fb.issueType}</span>
                </div>
              )}

              {currentUser.role === 'tutor' && (
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => moderateFeedback(fb.id, 'Resolved')}
                    className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-medium"
                  >
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    onClick={() => moderateFeedback(fb.id, 'Hidden')}
                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                  >
                    Hide Review
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
