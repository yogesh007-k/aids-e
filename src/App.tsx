/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { LandingPage } from './components/LandingPage';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardPage } from './pages/DashboardPage';
import { DoubtsPage } from './pages/DoubtsPage';
import { ExamPrepPage } from './pages/ExamPrepPage';
import { ExternalHubPage } from './pages/ExternalHubPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { LeaderboardAndPassportPage } from './pages/LeaderboardAndPassportPage';
import { MateAIPage } from './pages/MateAIPage';
import { MentorshipPage } from './pages/MentorshipPage';
import { MockTestPage } from './pages/MockTestPage';
import { NotificationsAndProfilePage } from './pages/NotificationsAndProfilePage';
import { ResourcesPage } from './pages/ResourcesPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SmartSearchPage } from './pages/SmartSearchPage';
import { TutorToolsPage } from './pages/TutorToolsPage';

const AppRouter: React.FC = () => {
  const { currentUser, activePage, loginAsDemoRole } = useApp();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart');
    const demoRole = params.get('demo');
    if (!currentUser && (autostart === '1' || demoRole)) {
      if (demoRole === 'senior' || demoRole === 'tutor' || demoRole === 'junior') {
        loginAsDemoRole(demoRole);
      } else {
        loginAsDemoRole('junior');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!currentUser) {
    return <LandingPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'resources':
        return <ResourcesPage key={activePage} mode="explore" />;
      case 'upload-resource':
        return <ResourcesPage key={activePage} mode="upload" />;
      case 'my-resources':
        return <ResourcesPage key={activePage} mode="my-resources" />;
      case 'file-approval':
        return <ResourcesPage key={activePage} mode="file-approval" />;
      case 'all-resources':
        return <ResourcesPage key={activePage} mode="all-resources" />;
      case 'smart-search':
        return <SmartSearchPage />;
      case 'ask-doubt':
        return <DoubtsPage key={activePage} mode="ask" />;
      case 'doubt-circle':
        return <DoubtsPage key={activePage} mode="circle" />;
      case 'student-doubts':
        return <DoubtsPage key={activePage} mode="senior-inbox" />;
      case 'discussion-moderation':
        return <DoubtsPage key={activePage} mode="tutor-moderation" />;
      case 'mate-ai':
        return <MateAIPage />;
      case 'mock-tests':
        return <MockTestPage />;
      case 'exam-prep':
        return <ExamPrepPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'mentorship':
        return <MentorshipPage key={activePage} mode="marketplace" />;
      case 'mentorship-requests':
        return <MentorshipPage key={activePage} mode="senior-requests" />;
      case 'external-hub':
        return <ExternalHubPage key={activePage} mode="hub" />;
      case 'link-approval':
        return <ExternalHubPage key={activePage} mode="tutor-approval" />;
      case 'feedback':
      case 'feedback-management':
        return <FeedbackPage key={activePage} />;
      case 'leaderboard':
        return <LeaderboardAndPassportPage key={activePage} mode="leaderboard" />;
      case 'my-contributions':
        return <LeaderboardAndPassportPage key={activePage} mode="contributions" />;
      case 'passport':
        return <LeaderboardAndPassportPage key={activePage} mode="passport" />;
      case 'missing-monitor':
        return <TutorToolsPage key={activePage} mode="missing-monitor" />;
      case 'resource-quality':
        return <TutorToolsPage key={activePage} mode="resource-quality" />;
      case 'student-analytics':
        return <TutorToolsPage key={activePage} mode="student-analytics" />;
      case 'announcements':
        return <TutorToolsPage key={activePage} mode="announcements" />;
      case 'notifications':
        return <NotificationsAndProfilePage key={activePage} mode="notifications" />;
      case 'profile':
        return <NotificationsAndProfilePage key={activePage} mode="profile" />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
