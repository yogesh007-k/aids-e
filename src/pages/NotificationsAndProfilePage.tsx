import React, { useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, UserCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/seedData';

interface NotificationsAndProfilePageProps {
  mode: 'notifications' | 'profile';
}

export const NotificationsAndProfilePage: React.FC<NotificationsAndProfilePageProps> = ({
  mode,
}) => {
  const {
    state,
    currentUser,
    markNotificationRead,
    markAllNotificationsRead,
    setActivePage,
    updateProfile,
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [department, setDepartment] = useState(currentUser?.department || 'CSE');
  const [semester, setSemester] = useState(currentUser?.semester || 4);
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skillsStr, setSkillsStr] = useState(currentUser?.skills.join(', ') || '');
  const [subjectsStr, setSubjectsStr] = useState(currentUser?.subjects.join(', ') || '');
  const [availability, setAvailability] = useState(currentUser?.availability || '');
  const [learningGoal, setLearningGoal] = useState(currentUser?.learningGoal || '');
  const [savedNotice, setSavedNotice] = useState('');

  if (!currentUser) return null;

  if (mode === 'notifications') {
    const relevant = state.notifications.filter(
      (n) =>
        n.userId === currentUser.id ||
        n.userId === 'all' ||
        n.targetRole === currentUser.role ||
        n.targetRole === 'all'
    );

    return (
      <div className="space-y-5">
        <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              <span>Notifications & Campus Alerts</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {relevant.filter((n) => !n.read).length} unread alert(s)
            </p>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-medium text-blue-700"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="space-y-3">
          {relevant.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-blue-100 shadow-xs text-center text-sm text-slate-500">
              You are all caught up.
            </div>
          ) : (
            relevant.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.read
                    ? 'bg-white border-blue-100 opacity-80'
                    : 'bg-[#F8FBFF] border-blue-200 shadow-xs'
                }`}
              >
                <div>
                  <div className="text-xs text-blue-600 font-medium capitalize">
                    {n.category.replace('_', ' ')} · {new Date(n.createdAt).toLocaleString()}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{n.title}</div>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.linkView && (
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setActivePage(n.linkView as any);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-medium"
                    >
                      Open
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || currentUser.name,
      department,
      semester,
      bio: bio.trim(),
      skills: skillsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      subjects: subjectsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      availability: availability.trim(),
      learningGoal: learningGoal.trim(),
    });
    setSavedNotice('Profile saved to local demo persistence.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-blue-100">
          <UserCircle className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Account & Academic Profile
            </h2>
            <p className="text-xs text-slate-500">
              {currentUser.email} · Role: <span className="capitalize font-semibold text-blue-600">{currentUser.role}</span>
            </p>
          </div>
        </div>

        {savedNotice && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="prof-dept" className="block text-xs font-medium text-slate-700 mb-1">
                Department
              </label>
              <select
                id="prof-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prof-sem" className="block text-xs font-medium text-slate-700 mb-1">
                Semester
              </label>
              <select
                id="prof-sem"
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700 mb-1">
              Academic Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-subj" className="block text-xs font-medium text-slate-700 mb-1">
                Subjects (comma-separated)
              </label>
              <input
                id="prof-subj"
                type="text"
                value={subjectsStr}
                onChange={(e) => setSubjectsStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="prof-skills" className="block text-xs font-medium text-slate-700 mb-1">
                Skills (comma-separated)
              </label>
              <input
                id="prof-skills"
                type="text"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-avail" className="block text-xs font-medium text-slate-700 mb-1">
                Availability
              </label>
              <input
                id="prof-avail"
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="prof-goal" className="block text-xs font-medium text-slate-700 mb-1">
                Learning Goal
              </label>
              <input
                id="prof-goal"
                type="text"
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
          >
            Save Profile Changes
          </button>
        </form>
      </div>
    </div>
  );
};
