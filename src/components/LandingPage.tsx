import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  Mic,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/seedData';
import type { UserRole } from '../types';
import { SeniMateLogo } from './Logo';

export const LandingPage: React.FC = () => {
  const { loginAsDemoRole, loginWithEmail, registerUser, aiConfigured } = useApp();
  const [authModal, setAuthModal] = useState<'none' | 'login' | 'register'>('none');
  const [emailInput, setEmailInput] = useState('aarav@senimate.edu');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('junior');
  const [regDept, setRegDept] = useState('CSE');
  const [regSem, setRegSem] = useState(4);
  const [authError, setAuthError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = loginWithEmail(emailInput);
    if (!res.ok) setAuthError(res.error || 'Unable to sign in.');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = registerUser({
      name: regName,
      email: regEmail,
      role: regRole,
      department: regDept,
      semester: regSem,
    });
    if (!res.ok) setAuthError(res.error || 'Unable to register.');
  };

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#home" aria-label="SENI MATE Home" className="whitespace-nowrap shrink-0">
            <SeniMateLogo size={32} showText />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#features" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setAuthModal('login');
              }}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setAuthModal('register');
              }}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Register
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setAuthModal('login');
              }}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              Launch Demo
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden bg-white border-b border-blue-100">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 70% 60% at 70% 15%, rgba(37,99,235,0.10), rgba(96,165,250,0.06) 45%, transparent 75%)',
            }}
          />
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch relative">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-blue-600 mb-3">
                Campus Knowledge Ecosystem · Demo Mode Ready
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-950 leading-[1.1] max-w-2xl">
                Your Campus. Your Knowledge. Your AI Companion.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                SENI MATE connects college juniors, peer seniors, and faculty tutors in a verified academic workspace—combining tutor-approved notes, Smart Doubt Routing, multilingual MATE AI voice support, and adaptive mock tests.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('junior')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Enter Junior Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('senior')}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Senior Demo
                </button>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('tutor')}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Tutor Demo
                </button>
              </div>

              <div className="mt-6 text-xs text-slate-500">
                Sample campus dataset with local persistence ·{' '}
                {aiConfigured ? 'Server Gemini AI connected' : 'Offline AI fallback ready'}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] rounded-2xl overflow-hidden border border-blue-200 bg-blue-950 shadow-lg">
                <img
                  src="/src/assets/images/hero_campus_network_1795094604429.jpg"
                  alt="SENI MATE futuristic campus digital knowledge atrium"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Verified Peer-to-Faculty Pipeline
                    </div>
                    <div className="text-xs text-blue-100 mt-0.5">
                      Senior uploads → Tutor approval → Grounded MATE AI & Junior study paths
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Demo Statistics Strip (Explicitly Labelled Demo Values) */}
          <div className="max-w-7xl mx-auto px-6 pb-14 relative">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Verified Notes & PYQs (Demo)', value: '140+' },
                { label: 'Doubts Routed & Answered (Demo)', value: '94%' },
                { label: 'Languages in MATE AI', value: 'EN / TA / Tanglish' },
                { label: 'Active Role Dashboards', value: '3 Roles' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-xl bg-[#F4F8FF] border border-blue-100"
                >
                  <div className="font-display text-2xl font-bold text-blue-950 tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Product Introduction & Asymmetric Bento Features */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-20 border-b border-blue-100">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-slate-950">
              Built for Real Campus Academic Workflows
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              Every uploaded file goes through faculty verification before reaching juniors. Every AI explanation cites only retrieved approved materials and routes tough questions directly to senior mentors or tutors.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4">
                  <Brain className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  01. Smart Doubt Routing & Grounded AI
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
                  Students ask questions in English, Tamil, or Tanglish. SENI MATE searches tutor-approved notes, generates step-by-step explanations with exact source page references, and escalates unanswered concepts to subject-matched seniors or faculty tutors.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-blue-100 text-xs text-slate-500 flex flex-wrap gap-3">
                <span>Zero hallucinated citations</span>
                <span aria-hidden="true">·</span>
                <span>Campus Doubt Circle threads</span>
                <span aria-hidden="true">·</span>
                <span>Tutor-verified badges</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                02. MATE AI Voice Companion
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Speak academic doubts aloud, listen to notes read back via speech synthesis, or navigate modules hands-free with built-in text fallback.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                03. Missing File Monitor & Quality Score
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Tutors define expected syllabus checklists and audit uploads with transparent quality scoring, duplicate detection, and version control.
              </p>
            </div>

            <div className="md:col-span-2 p-6 rounded-2xl bg-white border border-blue-100 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                04. Exam Command Centre, Mock Tests & Knowledge Passport
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                Generate timed MCQs from approved notes, pinpoint weak topics from real quiz results, build personalized 4-week study roadmaps, book 1-on-1 senior mentorship, and showcase verified learning milestones in a shareable Knowledge Passport.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works & Three User Roles */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold text-slate-950">
                Three Connected Roles. One Verified Loop.
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Switch effortlessly between Junior, Senior, and Tutor demo workspaces to inspect every permission boundary and workflow live.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  {
                    step: 'Step 01',
                    title: 'Seniors Contribute & Mentor',
                    desc: 'Upload PDFs, PPTXs, DOCXs, or diagrams, answer routed doubts, and host 1-on-1 mentorship slots.',
                  },
                  {
                    step: 'Step 02',
                    title: 'Tutors Verify & Govern Quality',
                    desc: 'Approve or reject files with feedback, monitor missing syllabus notes, and moderate discussions.',
                  },
                  {
                    step: 'Step 03',
                    title: 'Juniors Learn, Test & Grow',
                    desc: 'Search approved notes, query MATE AI in Tamil/Tanglish/English, take mock tests, and earn milestones.',
                  },
                ].map((item) => (
                  <div key={item.step} className="p-4 rounded-xl bg-white border border-blue-100 shadow-xs">
                    <div className="text-xs font-mono font-semibold text-blue-600">{item.step}</div>
                    <div className="font-display text-base font-semibold text-slate-900 mt-0.5">
                      {item.title}
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {/* Junior Role Card */}
              <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">Junior</h3>
                  <p className="text-xs text-slate-500 mt-1">Aarav Krishnan · Sem 4 CSE</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    <li>· Discover approved notes & PYQs</li>
                    <li>· Ask doubts & use MATE AI</li>
                    <li>· Mock tests & weak-topic radar</li>
                    <li>· Learning roadmap & mentorship</li>
                    <li>· Shareable Knowledge Passport</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('junior')}
                  className="mt-6 w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  Open Junior Demo
                </button>
              </div>

              {/* Senior Role Card */}
              <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between">
                <div>
                  <img
                    src="/src/assets/images/mentor_senior_avatar_1795094604114.jpg"
                    alt="Kavya Narayanan, Senior Mentor"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover mb-4 border border-blue-200"
                  />
                  <h3 className="font-display text-lg font-semibold text-slate-900">Senior</h3>
                  <p className="text-xs text-slate-500 mt-1">Kavya Narayanan · Sem 7 CSE</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    <li>· Upload notes & track approval</li>
                    <li>· Reply to routed student doubts</li>
                    <li>· Accept/reschedule mentorship</li>
                    <li>· Review student ratings</li>
                    <li>· Verified points & leaderboard</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('senior')}
                  className="mt-6 w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                >
                  Open Senior Demo
                </button>
              </div>

              {/* Tutor Role Card */}
              <div className="p-5 rounded-2xl bg-white border border-blue-100 shadow-xs flex flex-col justify-between">
                <div>
                  <img
                    src="/src/assets/images/tutor_faculty_avatar_1795094604085.jpg"
                    alt="Dr. Meera Raman, Faculty Tutor"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover mb-4 border border-blue-200"
                  />
                  <h3 className="font-display text-lg font-semibold text-slate-900">Tutor</h3>
                  <p className="text-xs text-slate-500 mt-1">Dr. Meera Raman · Faculty</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600">
                    <li>· Approve or reject uploads</li>
                    <li>· Missing file checklist monitor</li>
                    <li>· External link verification</li>
                    <li>· Resource quality & moderation</li>
                    <li>· Publish campus announcements</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemoRole('tutor')}
                  className="mt-6 w-full py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold transition-colors"
                >
                  Open Tutor Demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-blue-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-4 h-4 text-blue-600" />
            <span>SENI MATE · AI-Powered College Knowledge & Mentorship Ecosystem</span>
          </div>
          <div className="flex items-center gap-5">
            <span>Demo Mode with Local Persistence</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setAuthModal('login')}
              className="text-blue-700 hover:text-blue-800 font-medium transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>

      {/* Login / Register Modal */}
      {authModal !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-label={authModal === 'login' ? 'Sign in to SENI MATE' : 'Create SENI MATE account'}
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-blue-100 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <SeniMateLogo size={28} showText />
              <button
                type="button"
                onClick={() => setAuthModal('none')}
                aria-label="Close authentication modal"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-blue-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1 p-1 bg-blue-50 rounded-lg border border-blue-100 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthModal('login');
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                  authModal === 'login' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthModal('register');
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                  authModal === 'register' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                Register
              </button>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Demo Mode active with local browser persistence. Choose a 1-click demo role below or register a custom campus profile.
              </span>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {authError}
              </div>
            )}

            {authModal === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    College Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="aarav@senimate.edu"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  Sign In to Demo Account
                </button>

                <div className="pt-4 border-t border-blue-100">
                  <p className="text-xs text-slate-500 mb-2.5">One-Click Hackathon Judge Accounts:</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => loginAsDemoRole('junior')}
                      className="py-2 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-800"
                    >
                      Junior
                    </button>
                    <button
                      type="button"
                      onClick={() => loginAsDemoRole('senior')}
                      className="py-2 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-800"
                    >
                      Senior
                    </button>
                    <button
                      type="button"
                      onClick={() => loginAsDemoRole('tutor')}
                      className="py-2 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-800"
                    >
                      Tutor
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Priya Sundaram"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 mb-1">
                    College Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="priya@college.edu"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label htmlFor="reg-role" className="block text-xs font-medium text-slate-700 mb-1">
                      Role
                    </label>
                    <select
                      id="reg-role"
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                    >
                      <option value="junior">Junior</option>
                      <option value="senior">Senior</option>
                      <option value="tutor">Tutor</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-dept" className="block text-xs font-medium text-slate-700 mb-1">
                      Department
                    </label>
                    <select
                      id="reg-dept"
                      value={regDept}
                      onChange={(e) => setRegDept(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-sem" className="block text-xs font-medium text-slate-700 mb-1">
                      Semester
                    </label>
                    <select
                      id="reg-sem"
                      value={regSem}
                      onChange={(e) => setRegSem(Number(e.target.value))}
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors mt-2"
                >
                  Create Demo Account
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
