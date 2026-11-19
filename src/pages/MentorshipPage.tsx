import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_BY_DEPT } from '../data/seedData';
import type { MentorshipBooking, User } from '../types';

interface MentorshipPageProps {
  mode: 'marketplace' | 'senior-requests';
}

export const MentorshipPage: React.FC<MentorshipPageProps> = ({ mode }) => {
  const { state, currentUser, bookMentorship, updateBookingStatus, updateProfile } = useApp();
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [selectedMentor, setSelectedMentor] = useState<User | null>(null);
  const [bookSubject, setBookSubject] = useState('Operating Systems');
  const [bookDate, setBookDate] = useState('2026-11-24');
  const [bookTime, setBookTime] = useState('17:30');
  const [bookPurpose, setBookPurpose] = useState('');
  const [toast, setToast] = useState('');

  // Senior availability & reschedule modal
  const [availabilityInput, setAvailabilityInput] = useState(currentUser?.availability || '');
  const [rescheduleTarget, setRescheduleTarget] = useState<MentorshipBooking | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedTime, setReschedTime] = useState('');
  const [reschedNote, setReschedNote] = useState('');

  if (!currentUser) return null;

  const mentors = state.users.filter((u) => u.role === 'senior');
  const allSubjects = Array.from(new Set(Object.values(SUBJECTS_BY_DEPT).flat()));

  const filteredMentors = mentors.filter((m) =>
    subjectFilter === 'All' ? true : m.subjects.includes(subjectFilter)
  );

  const myBookings = state.bookings.filter((b) =>
    mode === 'senior-requests'
      ? b.seniorId === currentUser.id
      : b.juniorId === currentUser.id
  );

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor || !bookPurpose.trim()) return;
    bookMentorship({
      seniorId: selectedMentor.id,
      subject: bookSubject,
      purpose: bookPurpose,
      requestedDate: bookDate,
      requestedTime: bookTime,
    });
    setToast(`Mentorship request sent to ${selectedMentor.name}.`);
    setSelectedMentor(null);
    setBookPurpose('');
  };

  if (mode === 'senior-requests') {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Manage Your Mentorship Availability
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Juniors see this schedule before requesting a 1-on-1 session.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile({ availability: availabilityInput });
              setToast('Mentorship availability updated.');
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              aria-label="Senior mentorship availability schedule"
              value={availabilityInput}
              onChange={(e) => setAvailabilityInput(e.target.value)}
              className="w-64 px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              Save Schedule
            </button>
          </form>
        </div>

        {toast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {toast}
          </div>
        )}

        <div className="space-y-4">
          {myBookings.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-blue-100 shadow-xs text-center text-sm text-slate-500">
              No mentorship requests assigned to you yet.
            </div>
          ) : (
            myBookings.map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500">
                    From {b.juniorName} · {b.subject} ·{' '}
                    <span className="text-blue-600 font-semibold">{b.status}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">{b.purpose}</div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    Requested slot: {b.requestedDate} at {b.requestedTime}
                  </div>
                  {b.seniorNote && (
                    <div className="text-xs text-emerald-700 mt-1 font-medium">Note: {b.seniorNote}</div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {b.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Accepted', 'Confirmed for requested slot.')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(b);
                          setReschedDate(b.requestedDate);
                          setReschedTime(b.requestedTime);
                          setReschedNote('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Rejected', 'Schedule conflict — please pick another slot.')}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-medium"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {(b.status === 'Accepted' || b.status === 'Rescheduled') && (
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(b.id, 'Completed', 'Session completed!');
                        setToast('Session marked completed (+60 verified points awarded).');
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      Mark Completed (+60 pts)
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {rescheduleTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs" role="dialog">
            <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 shadow-2xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Reschedule Mentorship Session
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rs-date" className="block text-xs font-medium text-slate-700 mb-1">New Date</label>
                  <input
                    id="rs-date"
                    type="date"
                    value={reschedDate}
                    onChange={(e) => setReschedDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="rs-time" className="block text-xs font-medium text-slate-700 mb-1">New Time</label>
                  <input
                    id="rs-time"
                    type="time"
                    value={reschedTime}
                    onChange={(e) => setReschedTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="rs-note" className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <input
                  id="rs-note"
                  type="text"
                  value={reschedNote}
                  onChange={(e) => setReschedNote(e.target.value)}
                  placeholder="Proposed alternate slot..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateBookingStatus(
                      rescheduleTarget.id,
                      'Rescheduled',
                      reschedNote || 'Rescheduled to updated slot',
                      reschedDate,
                      reschedTime
                    );
                    setRescheduleTarget(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                >
                  Confirm Reschedule
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Senior Mentorship Marketplace
          </h2>
          <p className="text-xs text-slate-500">
            Book 1-on-1 academic sessions with verified high-contributing seniors.
          </p>
        </div>
        <select
          aria-label="Filter mentors by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
        >
          <option value="All">All Subjects</option>
          {allSubjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Mentor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {filteredMentors.map((mentor) => (
          <div
            key={mentor.id}
            className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-3">
                {mentor.avatarUrl ? (
                  <img
                    src={mentor.avatarUrl}
                    alt={mentor.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-blue-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-display text-lg font-bold text-blue-700">
                    {mentor.name.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">{mentor.name}</h3>
                  <div className="text-xs text-slate-500">
                    {mentor.department} · Sem {mentor.semester} ·{' '}
                    <span className="font-mono font-semibold text-blue-600 tabular-nums">{mentor.points} pts</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-3 leading-relaxed">{mentor.bio}</p>

              <div className="mt-3 space-y-1.5 text-xs">
                <div className="text-slate-600">
                  <strong className="text-slate-900">Subjects:</strong> {mentor.subjects.join(', ')}
                </div>
                <div className="text-slate-600">
                  <strong className="text-slate-900">Expertise:</strong> {mentor.expertise.join(' · ')}
                </div>
                <div className="text-blue-600 font-medium flex items-center gap-1.5 pt-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{mentor.availability}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedMentor(mentor);
                setBookSubject(mentor.subjects[0] || 'Operating Systems');
              }}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              Request Mentorship Session
            </button>
          </div>
        ))}
      </div>

      {/* My Bookings */}
      <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          <span>My Mentorship Bookings ({myBookings.length})</span>
        </h3>
        {myBookings.length === 0 ? (
          <p className="text-xs text-slate-500">
            You haven&apos;t requested a mentorship session yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myBookings.map((b) => (
              <div key={b.id} className="p-4 rounded-xl bg-[#F8FBFF] border border-blue-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{b.seniorName}</span>
                  <span
                    className={`font-semibold ${
                      b.status === 'Accepted' || b.status === 'Completed'
                        ? 'text-emerald-700'
                        : b.status === 'Rejected'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="text-xs font-medium text-blue-600 mt-0.5">{b.subject}</div>
                <p className="text-xs text-slate-600 mt-1.5">{b.purpose}</p>
                <div className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{b.requestedDate} · {b.requestedTime}</span>
                </div>
                {b.seniorNote && (
                  <div className="text-xs text-slate-600 mt-2 pt-2 border-t border-blue-100">
                    Mentor note: {b.seniorNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-label={`Book mentorship with ${selectedMentor.name}`}
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Book Session with {selectedMentor.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                aria-label="Close booking dialog"
                className="p-1 text-slate-400 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="bk-subj" className="block text-xs font-medium text-slate-700 mb-1">
                  Subject
                </label>
                <select
                  id="bk-subj"
                  value={bookSubject}
                  onChange={(e) => setBookSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  {selectedMentor.subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bk-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    required
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="bk-time" className="block text-xs font-medium text-slate-700 mb-1">
                    Time
                  </label>
                  <input
                    id="bk-time"
                    type="time"
                    required
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="bk-purpose" className="block text-xs font-medium text-slate-700 mb-1">
                  Question or Session Purpose
                </label>
                <textarea
                  id="bk-purpose"
                  required
                  rows={3}
                  value={bookPurpose}
                  onChange={(e) => setBookPurpose(e.target.value)}
                  placeholder="Describe the topic or problem set you want help with..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Send Mentorship Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
