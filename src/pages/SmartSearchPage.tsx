import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ExternalLink as ExternalIcon,
  FileSearch,
  MessageSquare,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/seedData';
import { searchKnowledgeBase } from '../utils/logic';

const SUGGESTIONS = ['Deadlocks', 'Banker Algorithm', 'BCNF', 'CPU Scheduling', 'AVL', 'Two-Phase Locking'];

export const SmartSearchPage: React.FC = () => {
  const { state, currentUser, addRecentSearch, downloadResource, setActivePage } = useApp();
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All');
  const [semester, setSemester] = useState('All');
  const [type, setType] = useState<'all' | 'resources' | 'pyqs' | 'discussions' | 'links'>('all');

  const onlyApproved = currentUser?.role === 'junior';

  const results = useMemo(
    () =>
      searchKnowledgeBase(
        query,
        { department, semester, type },
        state.resources,
        state.doubts,
        state.externalLinks,
        Boolean(onlyApproved)
      ),
    [query, department, semester, type, state.resources, state.doubts, state.externalLinks, onlyApproved]
  );

  if (!currentUser) return null;

  const handleRunSearch = (term: string) => {
    setQuery(term);
    if (term.trim()) addRecentSearch(term.trim());
  };

  const totalHits =
    results.resources.length + results.discussions.length + results.externalLinks.length;

  return (
    <div className="space-y-6">
      {/* Search Bar & Smart Filters */}
      <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) addRecentSearch(query.trim());
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Global smart search across notes, extracted text, PYQs, discussions, and links"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search resource names, subjects, topics, uploader, extracted text, PYQs..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Search Campus
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-blue-50 rounded-lg border border-blue-100">
            {[
              { id: 'all', label: 'All' },
              { id: 'resources', label: 'Notes & Files' },
              { id: 'pyqs', label: 'PYQs' },
              { id: 'discussions', label: 'Discussions' },
              { id: 'links', label: 'External Links' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setType(tab.id as typeof type)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  type === tab.id ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Search department filter"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            aria-label="Search semester filter"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={String(s)}>Sem {s}</option>
            ))}
          </select>
        </div>

        {/* Suggestions & Recent Searches */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-blue-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500">Suggestions:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleRunSearch(s)}
                className="text-blue-600 hover:text-blue-700 font-medium underline-offset-2 hover:underline"
              >
                {s}
              </button>
            ))}
          </div>
          {state.recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-slate-500">
              <span>Recent:</span>
              {state.recentSearches.slice(0, 4).map((rs) => (
                <button
                  key={rs}
                  type="button"
                  onClick={() => setQuery(rs)}
                  className="text-slate-700 hover:text-blue-700 font-medium"
                >
                  {rs}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">
          Showing {totalHits} matching result(s){query ? ` for "${query}"` : ''}
        </span>
        <span>
          {onlyApproved ? 'Showing tutor-approved materials only' : 'Showing all campus materials'}
        </span>
      </div>

      {totalHits === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-blue-100 shadow-xs text-center">
          <FileSearch className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-900">No matching knowledge items found</p>
          <p className="text-xs text-slate-500 mt-1">
            Try a broader keyword or ask your question directly to MATE AI & Senior Mentors.
          </p>
          <button
            type="button"
            onClick={() => setActivePage('ask-doubt')}
            className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Ask in Smart Doubt Routing
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Resource Matches */}
          {results.resources.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Study Resources & PYQs ({results.resources.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.resources.map(({ item, matchedInContent, contentDisabledNotice }) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-slate-500">
                        {item.subject} · Sem {item.semester} · {item.resourceType} · {item.format}
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                        {item.description}
                      </p>
                      {matchedInContent && (
                        <div className="mt-2 text-xs text-emerald-700 font-medium">
                          Matched inside extracted document text
                        </div>
                      )}
                      {contentDisabledNotice && (
                        <div className="mt-2 text-xs text-amber-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Content-based text search not enabled for this {item.format} file.</span>
                        </div>
                      )}
                    </div>
                    <div className="pt-3 border-t border-blue-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">By {item.uploaderName}</span>
                      <button
                        type="button"
                        onClick={() => downloadResource(item.id)}
                        className="text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Download ({item.downloadCount})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Discussion Matches */}
          {results.discussions.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Campus Doubt Circle Threads ({results.discussions.length})</span>
              </h2>
              <div className="space-y-3">
                {results.discussions.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-slate-500">
                        {d.subject} · {d.topic} · {d.language} · {d.status}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-0.5">{d.title}</div>
                      <p className="text-xs text-slate-600 mt-1">{d.question}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePage('doubt-circle')}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-700 shrink-0"
                    >
                      Open Thread ({d.replies.length})
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* External Link Matches */}
          {results.externalLinks.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <ExternalIcon className="w-4 h-4 text-blue-600" />
                <span>Curated External Learning Links ({results.externalLinks.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.externalLinks.map((link) => (
                  <div key={link.id} className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs">
                    <div className="text-xs text-slate-500">
                      {link.website} · {link.category} · {link.subject}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">{link.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{link.description}</p>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <span>Open Resource</span>
                      <ExternalIcon className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
