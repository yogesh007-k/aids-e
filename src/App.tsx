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
        return <ResourcesPage mode="explore" />;
      case 'upload-resource':
        return <ResourcesPage mode="upload" />;
      case 'my-resources':
        return <ResourcesPage mode="my-resources" />;
      case 'file-approval':
        return <ResourcesPage mode="file-approval" />;
      case 'all-resources':
        return <ResourcesPage mode="all-resources" />;
      case 'smart-search':
        return <SmartSearchPage />;
      case 'ask-doubt':
        return <DoubtsPage mode="ask" />;
      case 'doubt-circle':
        return <DoubtsPage mode="circle" />;
      case 'student-doubts':
        return <DoubtsPage mode="senior-inbox" />;
      case 'discussion-moderation':
        return <DoubtsPage mode="tutor-moderation" />;
      case 'mate-ai':
        return <MateAIPage />;
      case 'mock-tests':
        return <MockTestPage />;
      case 'exam-prep':
        return <ExamPrepPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'mentorship':
        return <MentorshipPage mode="marketplace" />;
      case 'mentorship-requests':
        return <MentorshipPage mode="senior-requests" />;
      case 'external-hub':
        return <ExternalHubPage mode="hub" />;
      case 'link-approval':
        return <ExternalHubPage mode="tutor-approval" />;
      case 'feedback':
      case 'feedback-management':
        return <FeedbackPage />;
      case 'leaderboard':
        return <LeaderboardAndPassportPage mode="leaderboard" />;
      case 'my-contributions':
        return <LeaderboardAndPassportPage mode="contributions" />;
      case 'passport':
        return <LeaderboardAndPassportPage mode="passport" />;
      case 'missing-monitor':
        return <TutorToolsPage mode="missing-monitor" />;
      case 'resource-quality':
        return <TutorToolsPage mode="resource-quality" />;
      case 'student-analytics':
        return <TutorToolsPage mode="student-analytics" />;
      case 'announcements':
        return <TutorToolsPage mode="announcements" />;
      case 'notifications':
        return <NotificationsAndProfilePage mode="notifications" />;
      case 'profile':
        return <NotificationsAndProfilePage mode="profile" />;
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
