import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Compass,
  FileCheck2,
  FolderSearch,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Link2,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Mic,
  PlayCircle,
  Search,
  ShieldAlert,
  Star,
  Trophy,
  Upload,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ActivePage } from '../context/AppContext';
import type { UserRole } from '../types';
import { DemoGuideDrawer } from './DemoGuideDrawer';
import { SeniMateLogo } from './Logo';

interface NavItem {
  id: ActivePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const JUNIOR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'resources', label: 'Explore Resources', icon: BookOpen },
  { id: 'smart-search', label: 'Smart Search', icon: Search },
  { id: 'ask-doubt', label: 'Ask a Doubt', icon: HelpCircle },
  { id: 'doubt-circle', label: 'Campus Doubt Circle', icon: MessageSquare },
  { id: 'mate-ai', label: 'MATE AI', icon: Mic },
  { id: 'mock-tests', label: 'Mock Tests', icon: CheckSquare },
  { id: 'exam-prep', label: 'Exam Preparation', icon: CalendarClock },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Compass },
  { id: 'mentorship', label: 'Mentorship', icon: Users },
  { id: 'external-hub', label: 'External Learning Hub', icon: Globe },
  { id: 'feedback', label: 'Feedback', icon: Star },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'passport', label: 'Knowledge Passport', icon: Award },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

const SENIOR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload-resource', label: 'Upload Resources', icon: Upload },
  { id: 'my-resources', label: 'My Resources', icon: BookMarked },
  { id: 'student-doubts', label: 'Student Doubts', icon: HelpCircle },
  { id: 'doubt-circle', label: 'Doubt Circle', icon: MessageSquare },
  { id: 'mentorship-requests', label: 'Mentorship Requests', icon: Users },
  { id: 'external-hub', label: 'External Learning Hub', icon: Globe },
  { id: 'feedback', label: 'Feedback', icon: Star },
  { id: 'my-contributions', label: 'My Contributions', icon: Award },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

const TUTOR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'file-approval', label: 'File Approval', icon: FileCheck2 },
  { id: 'all-resources', label: 'All Resources', icon: FolderSearch },
  { id: 'missing-monitor', label: 'Missing File Monitor', icon: ClipboardList },
  { id: 'link-approval', label: 'External Link Approval', icon: Link2 },
  { id: 'feedback-management', label: 'Feedback Management', icon: Star },
  { id: 'discussion-moderation', label: 'Discussion Moderation', icon: ShieldAlert },
  { id: 'resource-quality', label: 'Resource Quality', icon: Award },
  { id: 'student-analytics', label: 'Student Analytics', icon: BarChart3 },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    currentUser,
    activePage,
    setActivePage,
    loginAsDemoRole,
    logout,
    aiConfigured,
  } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);

  if (!currentUser) return null;

  const navItems =
    currentUser.role === 'junior'
      ? JUNIOR_NAV
      : currentUser.role === 'senior'
      ? SENIOR_NAV
      : TUTOR_NAV;

  const unreadCount = state.notifications.filter(
    (n) =>
      !n.read &&
      (n.userId === currentUser.id ||
        n.userId === 'all' ||
        n.targetRole === currentUser.role ||
        n.targetRole === 'all')
  ).length;

  const activeTitle = navItems.find((i) => i.id === activePage)?.label || 'Dashboard';

  const handleSelectNav = (id: ActivePage) => {
    setActivePage(id);
    setMobileNavOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-blue-100 flex items-center justify-between shrink-0">
        <SeniMateLogo size={28} showText />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-blue-50"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Switcher for Live Hackathon Demos */}
      <div className="px-4 py-3 border-b border-blue-100">
        <div className="text-[11px] font-medium text-slate-500 mb-2">
          Demo Mode · Switch Role
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-blue-50 rounded-lg border border-blue-100">
          {(['junior', 'senior', 'tutor'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => loginAsDemoRole(r)}
              className={`py-1.5 rounded-md text-xs font-semibold capitalize ${
                currentUser.role === r
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Workspace Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-left focus-visible:outline-2 focus-visible:outline-blue-600 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    active ? 'text-blue-100' : 'text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-full'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-blue-100 space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => setDemoDrawerOpen(true)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition-colors"
        >
          <PlayCircle className="w-4 h-4 shrink-0" />
          <span>8-Step Judge Demo Flow</span>
        </button>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-medium transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit to Landing Page</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-white border-r border-blue-100 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-blue-100 shadow-xl h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-blue-100 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-blue-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                <span className="capitalize whitespace-nowrap shrink-0">{currentUser.role} Workspace</span>
                <span aria-hidden="true" className="shrink-0">/</span>
                <span className="text-blue-700 font-medium truncate">{activeTitle}</span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
              <span>Demo Mode (Local Persistence)</span>
              <span aria-hidden="true">·</span>
              <span>{aiConfigured ? 'Gemini AI Active' : 'Offline Fallback Ready'}</span>
            </div>

            <button
              type="button"
              onClick={() => setDemoDrawerOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Demo Flow</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('notifications')}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative p-2 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-slate-600 hover:text-blue-700 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActivePage('profile')}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-left"
            >
              <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-slate-800 max-w-[120px] truncate">
                {currentUser.name}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>

      <DemoGuideDrawer open={demoDrawerOpen} onClose={() => setDemoDrawerOpen(false)} />
    </div>
  );
};
