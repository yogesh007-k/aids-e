import React, { useState } from 'react';
import { Award, CheckCircle2, Copy, Medal, Share2, ShieldCheck, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LeaderboardAndPassportPageProps {
  mode: 'leaderboard' | 'contributions' | 'passport';
}

export const LeaderboardAndPassportPage: React.FC<LeaderboardAndPassportPageProps> = ({
  mode,
}) => {
  const { state, currentUser } = useApp();
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'overall'>('overall');
  const [copiedShare, setCopiedShare] = useState(false);

  if (!currentUser) return null;

  const rankedUsers = [...state.users]
    .filter((u) => u.role !== 'tutor')
    .sort((a, b) => {
      if (period === 'weekly') return b.weeklyPoints - a.weeklyPoints;
      if (period === 'monthly') return b.monthlyPoints - a.monthlyPoints;
      return b.points - a.points;
    });

  if (mode === 'passport') {
    const contributedCount = state.resources.filter(
      (r) => r.uploaderId === currentUser.id && r.status === 'Approved'
    ).length;
    const doubtsAnswered = state.doubts.reduce(
      (sum, d) => sum + d.replies.filter((rep) => rep.authorId === currentUser.id).length,
      0
    );
    const mentorshipCount = state.bookings.filter(
      (b) =>
        (b.juniorId === currentUser.id || b.seniorId === currentUser.id) &&
        (b.status === 'Accepted' || b.status === 'Completed')
    ).length;
    const myAttempts = state.testAttempts.filter((a) => a.userId === currentUser.id);
    const bestScore =
      myAttempts.length > 0 ? Math.max(...myAttempts.map((a) => a.percentage)) : 0;
    const completedRoadmapTopics = state.roadmaps
      .filter((rm) => rm.userId === currentUser.id)
      .reduce((sum, rm) => sum + rm.steps.filter((s) => s.completed).length, 0);

    const shareSummary = `SENI MATE Knowledge Passport — ${currentUser.name} (${currentUser.department} Sem ${currentUser.semester}) | ${currentUser.points} Verified Pts | Best Mock Test: ${bestScore}% | Roadmap Topics Completed: ${completedRoadmapTopics}`;

    const handleCopyShare = () => {
      navigator.clipboard?.writeText(shareSummary);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    };

    return (
      <div className="space-y-6">
        {/* Passport Header Card */}
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center font-display text-2xl font-bold text-blue-700">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <div className="text-xs text-blue-600 font-medium">
                Verified Campus Knowledge Passport · {currentUser.department} Sem {currentUser.semester}
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                {currentUser.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{currentUser.bio}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyShare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 shadow-xs"
          >
            {copiedShare ? <CheckCircle2 className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedShare ? 'Copied Shareable Profile' : 'Share Achievement Profile'}</span>
          </button>
        </div>

        {/* Shareable Summary Preview */}
        <div className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs flex items-center justify-between gap-3 text-xs text-slate-700">
          <span className="truncate">{shareSummary}</span>
          <button
            type="button"
            onClick={handleCopyShare}
            aria-label="Copy shareable passport summary"
            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Passport Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Approved Contributions', val: contributedCount },
            { label: 'Doubts Answered', val: doubtsAnswered },
            { label: 'Mentorship Sessions', val: mentorshipCount },
            { label: 'Best Mock Test Score', val: `${bestScore}%` },
            { label: 'Roadmap Topics Done', val: completedRoadmapTopics },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs">
              <div className="text-xs text-slate-500">{m.label}</div>
              <div className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                {m.val}
              </div>
            </div>
          ))}
        </div>

        {/* Badges & Milestones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Earned Campus Badges</span>
            </h3>
            <div className="space-y-2.5">
              {currentUser.badges.map((badge) => (
                <div
                  key={badge}
                  className="p-3.5 rounded-xl bg-[#F8FBFF] border border-blue-100 flex items-center justify-between"
                >
                  <span className="text-sm font-medium text-slate-900">{badge}</span>
                  <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Medal className="w-4 h-4 text-blue-600" />
              <span>Learning Milestones & Achievements</span>
            </h3>
            <div className="space-y-2.5">
              {state.achievements.map((ach) => {
                const earned = ach.earnedByUserIds.includes(currentUser.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-xl border ${
                      earned
                        ? 'bg-blue-50/70 border-blue-200'
                        : 'bg-[#F8FBFF] border-blue-100 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{ach.title}</span>
                      <span className={earned ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                        {earned ? 'Unlocked' : 'In Progress'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{ach.description}</p>
                    <div className="text-[11px] text-slate-500 mt-1">Criteria: {ach.criteria}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'contributions') {
    const myEntries = state.contributions.filter((c) => c.userId === currentUser.id);
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              My Verified Contributions
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Points are strictly awarded for tutor-approved uploads, helpful answers, and completed mentorship sessions. Rejected or duplicate files earn 0 points.
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-3xl font-bold text-blue-600 tabular-nums">
              {currentUser.points}
            </div>
            <div className="text-xs text-slate-500">Total Verified Points</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">Contribution Ledger</h3>
          {myEntries.length === 0 ? (
            <p className="text-xs text-slate-500">
              No verified contributions logged yet. Upload study notes or answer a doubt to earn points.
            </p>
          ) : (
            <div className="divide-y divide-blue-100">
              {myEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900">{entry.description}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {entry.type.replace('_', ' ')} · {new Date(entry.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums shrink-0">
                    +{entry.points} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Student Contribution Leaderboard</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Zero points awarded for rejected, duplicate, or unverified uploads.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-blue-50 rounded-lg border border-blue-100">
          {(['weekly', 'monthly', 'overall'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                period === p
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-blue-100 shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-blue-100 text-[11px] font-semibold text-slate-600 bg-blue-50/70">
              <th className="py-3 px-4">Rank</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Role & Dept</th>
              <th className="py-3 px-4">Badges</th>
              <th className="py-3 px-4 text-right">Verified Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-100 text-sm">
            {rankedUsers.map((u, idx) => {
              const pts =
                period === 'weekly'
                  ? u.weeklyPoints
                  : period === 'monthly'
                  ? u.monthlyPoints
                  : u.points;
              return (
                <tr key={u.id} className="hover:bg-blue-50/40">
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-blue-600 tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">{u.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 capitalize">
                    {u.role} · {u.department} Sem {u.semester}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">
                    {u.badges.slice(0, 2).join(' · ') || 'Member'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                    {pts}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
