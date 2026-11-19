import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BOOKINGS,
  INITIAL_CONTRIBUTIONS,
  INITIAL_DOUBTS,
  INITIAL_EXAM_DATES,
  INITIAL_EXPECTED_RESOURCES,
  INITIAL_EXTERNAL_LINKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESOURCES,
  INITIAL_ROADMAPS,
  INITIAL_STUDY_GOALS,
  INITIAL_TEST_ATTEMPTS,
  INITIAL_USERS,
  INITIAL_FEEDBACKS,
} from '../data/seedData';
import type {
  Achievement,
  Announcement,
  BookingStatus,
  ContributionEntry,
  DemoFlowState,
  Doubt,
  DoubtLanguage,
  ExamDate,
  ExpectedResource,
  ExternalLink,
  ExternalLinkCategory,
  LearningRoadmap,
  MentorshipBooking,
  NotificationItem,
  Resource,
  ResourceFeedback,
  ResourceType,
  FileFormat,
  SourceReference,
  StudyGoal,
  TestAttempt,
  User,
  UserRole,
} from '../types';
import { detectDuplicateResource } from '../utils/logic';

export type ActivePage =
  | 'dashboard'
  | 'resources'
  | 'smart-search'
  | 'ask-doubt'
  | 'doubt-circle'
  | 'mate-ai'
  | 'mock-tests'
  | 'exam-prep'
  | 'roadmap'
  | 'mentorship'
  | 'external-hub'
  | 'feedback'
  | 'leaderboard'
  | 'passport'
  | 'notifications'
  | 'profile'
  | 'upload-resource'
  | 'my-resources'
  | 'student-doubts'
  | 'mentorship-requests'
  | 'my-contributions'
  | 'file-approval'
  | 'all-resources'
  | 'missing-monitor'
  | 'link-approval'
  | 'feedback-management'
  | 'discussion-moderation'
  | 'resource-quality'
  | 'student-analytics'
  | 'announcements';

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  resources: Resource[];
  feedbacks: ResourceFeedback[];
  doubts: Doubt[];
  bookings: MentorshipBooking[];
  expectedResources: ExpectedResource[];
  externalLinks: ExternalLink[];
  testAttempts: TestAttempt[];
  roadmaps: LearningRoadmap[];
  notifications: NotificationItem[];
  announcements: Announcement[];
  contributions: ContributionEntry[];
  achievements: Achievement[];
  studyGoals: StudyGoal[];
  examDates: ExamDate[];
  recentSearches: string[];
  demoFlow: DemoFlowState;
}

const STORAGE_KEY = 'senimate_demo_state_v1';

const defaultDemoFlow: DemoFlowState = {
  step1Uploaded: false,
  step2Approved: false,
  step3Downloaded: false,
  step4DoubtAsked: false,
  step5MateAiExplained: false,
  step6ReplyAdded: false,
  step7FeedbackSubmitted: false,
  step8PointsUpdated: false,
};

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.resources)) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to seed data
  }
  return {
    users: INITIAL_USERS,
    currentUserId: null,
    resources: INITIAL_RESOURCES,
    feedbacks: INITIAL_FEEDBACKS,
    doubts: INITIAL_DOUBTS,
    bookings: INITIAL_BOOKINGS,
    expectedResources: INITIAL_EXPECTED_RESOURCES,
    externalLinks: INITIAL_EXTERNAL_LINKS,
    testAttempts: INITIAL_TEST_ATTEMPTS,
    roadmaps: INITIAL_ROADMAPS,
    notifications: INITIAL_NOTIFICATIONS,
    announcements: INITIAL_ANNOUNCEMENTS,
    contributions: INITIAL_CONTRIBUTIONS,
    achievements: INITIAL_ACHIEVEMENTS,
    studyGoals: INITIAL_STUDY_GOALS,
    examDates: INITIAL_EXAM_DATES,
    recentSearches: ['Deadlocks', 'Banker Algorithm', 'BCNF'],
    demoFlow: defaultDemoFlow,
  };
}

interface AppContextValue {
  state: PersistedState;
  currentUser: User | null;
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  aiConfigured: boolean;
  loginAsDemoRole: (role: UserRole) => void;
  loginWithEmail: (email: string) => { ok: boolean; error?: string };
  registerUser: (input: {
    name: string;
    email: string;
    role: UserRole;
    department: string;
    semester: number;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  resetDemoData: () => void;
  addRecentSearch: (q: string) => void;
  uploadResource: (input: {
    title: string;
    description: string;
    department: string;
    semester: number;
    subject: string;
    topic: string;
    resourceType: ResourceType;
    format: FileFormat;
    fileName: string;
    fileSize: string;
    pageCount: number;
    extractedText: string;
    contentSearchEnabled: boolean;
    fileDataUrl?: string;
    asNewVersionForId?: string;
  }) => { ok: boolean; resource?: Resource; duplicateFound?: Resource; error?: string };
  approveResource: (resourceId: string) => void;
  rejectResource: (resourceId: string, reason: string) => void;
  downloadResource: (resourceId: string) => void;
  toggleBookmark: (resourceId: string) => void;
  addFeedback: (input: {
    resourceId: string;
    rating: number;
    comment: string;
    suggestion: string;
    isIssueReport: boolean;
    issueType?: 'Incorrect Content' | 'Outdated Syllabus' | 'Formatting Issue' | 'Other';
  }) => void;
  moderateFeedback: (feedbackId: string, status: 'Active' | 'Hidden' | 'Resolved') => void;
  createDoubt: (input: {
    subject: string;
    topic: string;
    title: string;
    question: string;
    language: DoubtLanguage;
    attachedFileName?: string;
    aiExplanation?: string;
    aiSourceType?: 'gemini' | 'demo-fallback';
    sourceRefs: SourceReference[];
    routeToRole?: 'senior' | 'tutor';
  }) => Doubt;
  addDoubtReply: (doubtId: string, content: string, markVerified?: boolean) => void;
  toggleHelpfulReply: (doubtId: string, replyId: string) => void;
  resolveDoubt: (doubtId: string) => void;
  reportDoubt: (doubtId: string, reason: string) => void;
  clearDoubtReport: (doubtId: string) => void;
  deleteDoubt: (doubtId: string) => void;
  bookMentorship: (input: {
    seniorId: string;
    subject: string;
    purpose: string;
    requestedDate: string;
    requestedTime: string;
  }) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus, seniorNote?: string, newDate?: string, newTime?: string) => void;
  addExpectedResource: (input: {
    department: string;
    semester: number;
    subject: string;
    topic: string;
    resourceType: ResourceType;
  }) => void;
  removeExpectedResource: (id: string) => void;
  submitExternalLink: (input: {
    title: string;
    url: string;
    website: string;
    category: ExternalLinkCategory;
    department: string;
    semester: number;
    subject: string;
    description: string;
  }) => void;
  moderateExternalLink: (id: string, status: 'Approved' | 'Rejected', reason?: string) => void;
  recordTestAttempt: (attempt: TestAttempt) => void;
  saveRoadmap: (roadmap: LearningRoadmap) => void;
  toggleRoadmapStep: (roadmapId: string, stepId: string) => void;
  toggleStudyGoal: (goalId: string) => void;
  addStudyGoal: (text: string, subject: string) => void;
  publishAnnouncement: (input: {
    title: string;
    message: string;
    department: string;
    priority: 'Normal' | 'Important' | 'Exam Alert';
  }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (updates: Partial<User>) => void;
  markMateAiExplained: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [aiConfigured, setAiConfigured] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;

  const pushNotification = (
    draft: PersistedState,
    notif: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>
  ) => {
    draft.notifications = [
      {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...draft.notifications,
    ];
  };

  const awardVerifiedPoints = (
    draft: PersistedState,
    userId: string,
    points: number,
    type: ContributionEntry['type'],
    description: string
  ) => {
    const target = draft.users.find((u) => u.id === userId);
    if (!target || target.role === 'tutor') return;
    target.points += points;
    target.weeklyPoints += points;
    target.monthlyPoints += points;
    draft.contributions = [
      {
        id: `cont-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId,
        userName: target.name,
        type,
        points,
        description,
        verified: true,
        createdAt: new Date().toISOString(),
      },
      ...draft.contributions,
    ];
    draft.demoFlow.step8PointsUpdated = true;
  };

  const loginAsDemoRole = (role: UserRole) => {
    const demoUser = state.users.find((u) => u.role === role);
    if (demoUser) {
      setState((prev) => ({ ...prev, currentUserId: demoUser.id }));
      setActivePage('dashboard');
    }
  };

  const loginWithEmail = (email: string) => {
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'No demo account matched that email. Try aarav@senimate.edu, kavya@senimate.edu, or meera@senimate.edu.' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    setActivePage('dashboard');
    return { ok: true };
  };

  const registerUser: AppContextValue['registerUser'] = ({ name, email, role, department, semester }) => {
    if (!name.trim() || !email.trim()) {
      return { ok: false, error: 'Full name and college email are required.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      department,
      semester,
      bio: `${role === 'tutor' ? 'Faculty Tutor' : `Semester ${semester} ${department} student`} on SENI MATE.`,
      skills: [],
      subjects: [],
      expertise: [],
      availability: 'Weekdays 5:00 PM – 7:00 PM',
      points: 0,
      weeklyPoints: 0,
      monthlyPoints: 0,
      badges: ['New Campus Member'],
      joinedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    setActivePage('dashboard');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActivePage('dashboard');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      currentUserId: currentUser?.id || null,
      resources: INITIAL_RESOURCES,
      feedbacks: INITIAL_FEEDBACKS,
      doubts: INITIAL_DOUBTS,
      bookings: INITIAL_BOOKINGS,
      expectedResources: INITIAL_EXPECTED_RESOURCES,
      externalLinks: INITIAL_EXTERNAL_LINKS,
      testAttempts: INITIAL_TEST_ATTEMPTS,
      roadmaps: INITIAL_ROADMAPS,
      notifications: INITIAL_NOTIFICATIONS,
      announcements: INITIAL_ANNOUNCEMENTS,
      contributions: INITIAL_CONTRIBUTIONS,
      achievements: INITIAL_ACHIEVEMENTS,
      studyGoals: INITIAL_STUDY_GOALS,
      examDates: INITIAL_EXAM_DATES,
      recentSearches: ['Deadlocks', 'Banker Algorithm', 'BCNF'],
      demoFlow: defaultDemoFlow,
    });
  };

  const addRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [clean, ...prev.recentSearches.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6),
    }));
  };

  const uploadResource: AppContextValue['uploadResource'] = (input) => {
    if (!currentUser) return { ok: false, error: 'You must be signed in to upload resources.' };
    if (!input.title.trim() || !input.description.trim() || !input.subject.trim() || !input.topic.trim()) {
      return { ok: false, error: 'Please complete title, description, subject, and topic.' };
    }

    if (input.asNewVersionForId) {
      let updatedRes: Resource | undefined;
      setState((prev) => {
        const next = structuredClone(prev);
        const target = next.resources.find((r) => r.id === input.asNewVersionForId);
        if (target) {
          target.version += 1;
          target.fileName = input.fileName;
          target.fileSize = input.fileSize;
          target.extractedText = input.extractedText || target.extractedText;
          target.contentSearchEnabled = Boolean(target.extractedText.trim());
          target.updatedAt = new Date().toISOString();
          target.status = currentUser.role === 'tutor' ? 'Approved' : 'Pending';
          target.versions = [
            ...target.versions,
            {
              version: target.version,
              fileName: input.fileName,
              fileSize: input.fileSize,
              uploadedAt: new Date().toISOString(),
              changelog: `Uploaded v${target.version} revision`,
            },
          ];
          updatedRes = target;
          pushNotification(next, {
            userId: 'user-tutor-1',
            targetRole: 'tutor',
            category: 'new_material',
            title: 'Updated Resource Version Submitted',
            message: `${currentUser.name} uploaded v${target.version} of "${target.title}".`,
            linkView: 'file-approval',
          });
        }
        return next;
      });
      return { ok: true, resource: updatedRes };
    }

    const dup = detectDuplicateResource(input.title, input.subject, input.fileName, state.resources);
    const now = new Date().toISOString();
    const isIncomplete = input.description.trim().length < 15;
    const status = currentUser.role === 'tutor' ? 'Approved' : isIncomplete ? 'Incomplete' : 'Pending';

    const newRes: Resource = {
      id: `res-${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      department: input.department,
      semester: input.semester,
      subject: input.subject,
      topic: input.topic.trim(),
      resourceType: input.resourceType,
      format: input.format,
      fileName: input.fileName,
      fileSize: input.fileSize,
      pageCount: input.pageCount || 1,
      extractedText: input.extractedText,
      contentSearchEnabled: input.contentSearchEnabled,
      uploaderId: currentUser.id,
      uploaderName: currentUser.name,
      uploaderRole: currentUser.role,
      createdAt: now,
      updatedAt: now,
      status,
      reviewedBy: currentUser.role === 'tutor' ? currentUser.name : undefined,
      version: 1,
      versions: [
        {
          version: 1,
          fileName: input.fileName,
          fileSize: input.fileSize,
          uploadedAt: now,
          changelog: 'Initial submission',
        },
      ],
      downloadCount: 0,
      bookmarkUserIds: [],
      isDuplicateOf: dup ? dup.id : undefined,
      reportedIssues: 0,
      fileDataUrl: input.fileDataUrl,
    };

    setState((prev) => {
      const next = structuredClone(prev);
      next.resources = [newRes, ...next.resources];
      next.demoFlow.step1Uploaded = true;
      if (status === 'Pending') {
        pushNotification(next, {
          userId: 'user-tutor-1',
          targetRole: 'tutor',
          category: 'new_material',
          title: 'New Resource Awaiting Approval',
          message: `${currentUser.name} uploaded "${newRes.title}" (${newRes.subject}).`,
          linkView: 'file-approval',
        });
      }
      return next;
    });

    return { ok: true, resource: newRes, duplicateFound: dup || undefined };
  };

  const approveResource = (resourceId: string) => {
    if (!currentUser || currentUser.role !== 'tutor') return;
    setState((prev) => {
      const next = structuredClone(prev);
      const res = next.resources.find((r) => r.id === resourceId);
      if (!res || res.status === 'Approved') return prev;
      res.status = 'Approved';
      res.reviewedBy = currentUser.name;
      res.rejectionReason = undefined;
      res.updatedAt = new Date().toISOString();
      next.demoFlow.step2Approved = true;

      if (!res.isDuplicateOf) {
        awardVerifiedPoints(
          next,
          res.uploaderId,
          50,
          'resource_approved',
          `Approved resource (${res.id}): ${res.title}`
        );
      }

      pushNotification(next, {
        userId: res.uploaderId,
        targetRole: 'senior',
        category: 'resource_approved',
        title: 'Resource Approved!',
        message: `${currentUser.name} approved "${res.title}". You earned +50 contribution points.`,
        linkView: 'my-resources',
      });
      pushNotification(next, {
        userId: 'all',
        targetRole: 'junior',
        category: 'new_material',
        title: 'New Verified Study Material',
        message: `"${res.title}" (${res.subject}) is now available in Explore Resources.`,
        linkView: 'resources',
      });
      return next;
    });
  };

  const rejectResource = (resourceId: string, reason: string) => {
    if (!currentUser || currentUser.role !== 'tutor') return;
    setState((prev) => {
      const next = structuredClone(prev);
      const res = next.resources.find((r) => r.id === resourceId);
      if (!res) return prev;
      res.status = 'Rejected';
      res.reviewedBy = currentUser.name;
      res.rejectionReason = reason.trim() || 'Does not meet syllabus or clarity criteria.';
      res.updatedAt = new Date().toISOString();

      pushNotification(next, {
        userId: res.uploaderId,
        targetRole: 'senior',
        category: 'resource_rejected',
        title: 'Resource Needs Revision',
        message: `"${res.title}" was rejected: ${res.rejectionReason}`,
        linkView: 'my-resources',
      });
      return next;
    });
  };

  const downloadResource = (resourceId: string) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const res = next.resources.find((r) => r.id === resourceId);
      if (res) {
        res.downloadCount += 1;
        next.demoFlow.step3Downloaded = true;
      }
      return next;
    });
  };

  const toggleBookmark = (resourceId: string) => {
    if (!currentUser) return;
    setState((prev) => {
      const next = structuredClone(prev);
      const res = next.resources.find((r) => r.id === resourceId);
      if (!res) return prev;
      if (res.bookmarkUserIds.includes(currentUser.id)) {
        res.bookmarkUserIds = res.bookmarkUserIds.filter((id) => id !== currentUser.id);
      } else {
        res.bookmarkUserIds = [...res.bookmarkUserIds, currentUser.id];
      }
      return next;
    });
  };

  const addFeedback: AppContextValue['addFeedback'] = (input) => {
    if (!currentUser) return;
    setState((prev) => {
      const next = structuredClone(prev);
      const res = next.resources.find((r) => r.id === input.resourceId);
      if (!res) return prev;
      const fb: ResourceFeedback = {
        id: `fb-${Date.now()}`,
        resourceId: res.id,
        resourceTitle: res.title,
        userId: currentUser.id,
        userName: currentUser.name,
        userRole: currentUser.role,
        rating: input.rating,
        comment: input.comment.trim(),
        suggestion: input.suggestion.trim(),
        isIssueReport: input.isIssueReport,
        issueType: input.issueType,
        moderatedStatus: 'Active',
        createdAt: new Date().toISOString(),
      };
      next.feedbacks = [fb, ...next.feedbacks];
      if (input.isIssueReport) {
        res.reportedIssues += 1;
      }
      next.demoFlow.step7FeedbackSubmitted = true;

      if (input.rating >= 4 && !input.isIssueReport) {
        awardVerifiedPoints(
          next,
          res.uploaderId,
          15,
          'resource_approved',
          `High student rating (${input.rating}/5) on ${res.title}`
        );
      }

      pushNotification(next, {
        userId: res.uploaderId,
        targetRole: 'senior',
        category: 'feedback',
        title: input.isIssueReport ? 'Issue Reported on Resource' : 'New Resource Review',
        message: `${currentUser.name} rated "${res.title}" ${input.rating}/5.`,
        linkView: 'feedback',
      });
      return next;
    });
  };

  const moderateFeedback = (feedbackId: string, status: 'Active' | 'Hidden' | 'Resolved') => {
    setState((prev) => {
      const next = structuredClone(prev);
      const fb = next.feedbacks.find((f) => f.id === feedbackId);
      if (fb) fb.moderatedStatus = status;
      return next;
    });
  };

  const createDoubt: AppContextValue['createDoubt'] = (input) => {
    const author = currentUser || state.users[0];
    // Smart Doubt Routing: match senior by subject or fallback to tutor
    const matchedSenior = state.users.find(
      (u) =>
        u.role === 'senior' &&
        u.subjects.some((s) => s.toLowerCase() === input.subject.toLowerCase())
    );
    const matchedTutor = state.users.find((u) => u.role === 'tutor');

    const routedTarget =
      input.routeToRole === 'tutor'
        ? matchedTutor
        : matchedSenior || matchedTutor;

    const newDoubt: Doubt = {
      id: `doubt-${Date.now()}`,
      studentId: author.id,
      studentName: author.name,
      department: author.department,
      semester: author.semester,
      subject: input.subject,
      topic: input.topic,
      title: input.title.trim(),
      question: input.question.trim(),
      language: input.language,
      attachedFileName: input.attachedFileName,
      aiExplanation: input.aiExplanation,
      aiSourceType: input.aiSourceType,
      sourceRefs: input.sourceRefs,
      routedToRole: routedTarget?.role === 'tutor' ? 'tutor' : 'senior',
      routedToUserId: routedTarget?.id,
      routedToUserName: routedTarget?.name,
      routingReason: routedTarget
        ? `Smart Doubt Routing matched ${routedTarget.name} (${routedTarget.role === 'tutor' ? 'Faculty Tutor' : `${input.subject} Senior Mentor`})`
        : undefined,
      status: 'Open',
      helpfulCount: 0,
      reported: false,
      replies: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const next = structuredClone(prev);
      next.doubts = [newDoubt, ...next.doubts];
      next.demoFlow.step4DoubtAsked = true;
      if (input.aiExplanation) {
        next.demoFlow.step5MateAiExplained = true;
      }
      if (routedTarget) {
        pushNotification(next, {
          userId: routedTarget.id,
          targetRole: routedTarget.role,
          category: 'doubt_reply',
          title: 'Smart Doubt Routed to You',
          message: `${author.name} asked about "${newDoubt.topic}" (${newDoubt.subject}).`,
          linkView: routedTarget.role === 'senior' ? 'student-doubts' : 'discussion-moderation',
        });
      }
      return next;
    });

    return newDoubt;
  };

  const addDoubtReply = (doubtId: string, content: string, markVerified = false) => {
    if (!currentUser || !content.trim()) return;
    setState((prev) => {
      const next = structuredClone(prev);
      const d = next.doubts.find((item) => item.id === doubtId);
      if (!d) return prev;
      const isTutor = currentUser.role === 'tutor';
      const verified = isTutor || markVerified;
      d.replies = [
        ...d.replies,
        {
          id: `rep-${Date.now()}`,
          doubtId: d.id,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          content: content.trim(),
          isTutorVerified: verified,
          helpfulCount: 0,
          helpfulUserIds: [],
          createdAt: new Date().toISOString(),
        },
      ];
      if (d.status === 'Open') d.status = 'Answered';
      next.demoFlow.step6ReplyAdded = true;

      if (currentUser.role === 'senior') {
        awardVerifiedPoints(
          next,
          currentUser.id,
          verified ? 30 : 20,
          verified ? 'tutor_verified' : 'helpful_answer',
          `Answered doubt: ${d.title}`
        );
      }

      pushNotification(next, {
        userId: d.studentId,
        targetRole: 'junior',
        category: 'doubt_reply',
        title: 'New Reply to Your Doubt',
        message: `${currentUser.name} replied to "${d.title}".`,
        linkView: 'doubt-circle',
      });
      return next;
    });
  };

  const toggleHelpfulReply = (doubtId: string, replyId: string) => {
    if (!currentUser) return;
    setState((prev) => {
      const next = structuredClone(prev);
      const d = next.doubts.find((item) => item.id === doubtId);
      const r = d?.replies.find((rep) => rep.id === replyId);
      if (!r) return prev;
      if (r.helpfulUserIds.includes(currentUser.id)) {
        r.helpfulUserIds = r.helpfulUserIds.filter((id) => id !== currentUser.id);
        r.helpfulCount = Math.max(0, r.helpfulCount - 1);
      } else {
        r.helpfulUserIds = [...r.helpfulUserIds, currentUser.id];
        r.helpfulCount += 1;
        awardVerifiedPoints(
          next,
          r.authorId,
          10,
          'helpful_answer',
          `Helpful vote on answer in "${d?.title}"`
        );
      }
      return next;
    });
  };

  const resolveDoubt = (doubtId: string) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const d = next.doubts.find((item) => item.id === doubtId);
      if (d) d.status = 'Resolved';
      return next;
    });
  };

  const reportDoubt = (doubtId: string, reason: string) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const d = next.doubts.find((item) => item.id === doubtId);
      if (d) {
        d.reported = true;
        d.reportReason = reason.trim() || 'Flagged for tutor review';
        pushNotification(next, {
          userId: 'user-tutor-1',
          targetRole: 'tutor',
          category: 'announcement',
          title: 'Discussion Thread Flagged',
          message: `"${d.title}" was reported: ${d.reportReason}`,
          linkView: 'discussion-moderation',
        });
      }
      return next;
    });
  };

  const clearDoubtReport = (doubtId: string) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const d = next.doubts.find((item) => item.id === doubtId);
      if (d) {
        d.reported = false;
        d.reportReason = undefined;
      }
      return next;
    });
  };

  const deleteDoubt = (doubtId: string) => {
    setState((prev) => ({
      ...prev,
      doubts: prev.doubts.filter((d) => d.id !== doubtId),
    }));
  };

  const bookMentorship: AppContextValue['bookMentorship'] = (input) => {
    if (!currentUser) return;
    const senior = state.users.find((u) => u.id === input.seniorId);
    if (!senior) return;
    const booking: MentorshipBooking = {
      id: `book-${Date.now()}`,
      juniorId: currentUser.id,
      juniorName: currentUser.name,
      seniorId: senior.id,
      seniorName: senior.name,
      subject: input.subject,
      purpose: input.purpose.trim(),
      requestedDate: input.requestedDate,
      requestedTime: input.requestedTime,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = structuredClone(prev);
      next.bookings = [booking, ...next.bookings];
      pushNotification(next, {
        userId: senior.id,
        targetRole: 'senior',
        category: 'mentorship',
        title: 'New Mentorship Request',
        message: `${currentUser.name} requested a session for ${input.subject} on ${input.requestedDate}.`,
        linkView: 'mentorship-requests',
      });
      return next;
    });
  };

  const updateBookingStatus: AppContextValue['updateBookingStatus'] = (
    bookingId,
    status,
    seniorNote,
    newDate,
    newTime
  ) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const b = next.bookings.find((item) => item.id === bookingId);
      if (!b) return prev;
      const wasCompleted = b.status === 'Completed';
      b.status = status;
      if (seniorNote) b.seniorNote = seniorNote;
      if (newDate) b.requestedDate = newDate;
      if (newTime) b.requestedTime = newTime;

      if (status === 'Completed' && !wasCompleted) {
        awardVerifiedPoints(
          next,
          b.seniorId,
          60,
          'mentorship_completed',
          `Completed mentorship session with ${b.juniorName} (${b.subject})`
        );
      }

      pushNotification(next, {
        userId: b.juniorId,
        targetRole: 'junior',
        category: 'mentorship',
        title: `Mentorship Session ${status}`,
        message: `${b.seniorName} marked your ${b.subject} request as ${status}.`,
        linkView: 'mentorship',
      });
      return next;
    });
  };

  const addExpectedResource: AppContextValue['addExpectedResource'] = (input) => {
    if (!currentUser || currentUser.role !== 'tutor') return;
    const item: ExpectedResource = {
      id: `exp-${Date.now()}`,
      ...input,
      createdByTutor: currentUser.name,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = structuredClone(prev);
      next.expectedResources = [item, ...next.expectedResources];
      pushNotification(next, {
        userId: 'all',
        targetRole: 'senior',
        category: 'missing_file',
        title: 'New Expected Syllabus Resource Added',
        message: `Tutor added "${item.topic}" (${item.resourceType}) for ${item.subject} Sem ${item.semester}.`,
        linkView: 'upload-resource',
      });
      return next;
    });
  };

  const removeExpectedResource = (id: string) => {
    setState((prev) => ({
      ...prev,
      expectedResources: prev.expectedResources.filter((e) => e.id !== id),
    }));
  };

  const submitExternalLink: AppContextValue['submitExternalLink'] = (input) => {
    if (!currentUser) return;
    const link: ExternalLink = {
      id: `link-${Date.now()}`,
      ...input,
      submittedById: currentUser.id,
      submittedByName: currentUser.name,
      status: currentUser.role === 'tutor' ? 'Approved' : 'Pending',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = structuredClone(prev);
      next.externalLinks = [link, ...next.externalLinks];
      if (link.status === 'Pending') {
        pushNotification(next, {
          userId: 'user-tutor-1',
          targetRole: 'tutor',
          category: 'new_material',
          title: 'External Learning Link Submitted',
          message: `${currentUser.name} submitted "${link.title}" for approval.`,
          linkView: 'link-approval',
        });
      }
      return next;
    });
  };

  const moderateExternalLink = (id: string, status: 'Approved' | 'Rejected', reason?: string) => {
    if (!currentUser || currentUser.role !== 'tutor') return;
    setState((prev) => {
      const next = structuredClone(prev);
      const link = next.externalLinks.find((l) => l.id === id);
      if (!link) return prev;
      link.status = status;
      if (reason) link.rejectionReason = reason;
      if (status === 'Approved') {
        awardVerifiedPoints(
          next,
          link.submittedById,
          20,
          'tutor_verified',
          `Approved external learning link: ${link.title}`
        );
      }
      pushNotification(next, {
        userId: link.submittedById,
        targetRole: 'senior',
        category: status === 'Approved' ? 'resource_approved' : 'resource_rejected',
        title: `External Link ${status}`,
        message: `Your link "${link.title}" was ${status.toLowerCase()} by ${currentUser.name}.`,
        linkView: 'external-hub',
      });
      return next;
    });
  };

  const recordTestAttempt = (attempt: TestAttempt) => {
    setState((prev) => {
      const next = structuredClone(prev);
      next.testAttempts = [attempt, ...next.testAttempts];
      if (attempt.percentage >= 80) {
        const ach = next.achievements.find((a) => a.id === 'ach-3');
        if (ach && !ach.earnedByUserIds.includes(attempt.userId)) {
          ach.earnedByUserIds.push(attempt.userId);
        }
        pushNotification(next, {
          userId: attempt.userId,
          targetRole: 'junior',
          category: 'achievement',
          title: 'Strong Mock Test Score!',
          message: `You scored ${attempt.percentage}% on ${attempt.testTitle}.`,
          linkView: 'passport',
        });
      }
      return next;
    });
  };

  const saveRoadmap = (roadmap: LearningRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmaps: [roadmap, ...prev.roadmaps],
    }));
  };

  const toggleRoadmapStep = (roadmapId: string, stepId: string) => {
    setState((prev) => {
      const next = structuredClone(prev);
      const rm = next.roadmaps.find((r) => r.id === roadmapId);
      const step = rm?.steps.find((s) => s.id === stepId);
      if (step) step.completed = !step.completed;
      return next;
    });
  };

  const toggleStudyGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      studyGoals: prev.studyGoals.map((g) =>
        g.id === goalId ? { ...g, completed: !g.completed } : g
      ),
    }));
  };

  const addStudyGoal = (text: string, subject: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      studyGoals: [
        ...prev.studyGoals,
        { id: `sg-${Date.now()}`, text: text.trim(), subject, completed: false },
      ],
    }));
  };

  const publishAnnouncement: AppContextValue['publishAnnouncement'] = (input) => {
    if (!currentUser || currentUser.role !== 'tutor') return;
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      ...input,
      authorId: currentUser.id,
      authorName: currentUser.name,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = structuredClone(prev);
      next.announcements = [ann, ...next.announcements];
      pushNotification(next, {
        userId: 'all',
        targetRole: 'all',
        category: 'announcement',
        title: `Announcement: ${ann.title}`,
        message: ann.message,
        linkView: 'notifications',
      });
      return next;
    });
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
    }));
  };

  const markMateAiExplained = () => {
    setState((prev) => ({
      ...prev,
      demoFlow: { ...prev.demoFlow, step5MateAiExplained: true },
    }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        activePage,
        setActivePage,
        aiConfigured,
        loginAsDemoRole,
        loginWithEmail,
        registerUser,
        logout,
        resetDemoData,
        addRecentSearch,
        uploadResource,
        approveResource,
        rejectResource,
        downloadResource,
        toggleBookmark,
        addFeedback,
        moderateFeedback,
        createDoubt,
        addDoubtReply,
        toggleHelpfulReply,
        resolveDoubt,
        reportDoubt,
        clearDoubtReport,
        deleteDoubt,
        bookMentorship,
        updateBookingStatus,
        addExpectedResource,
        removeExpectedResource,
        submitExternalLink,
        moderateExternalLink,
        recordTestAttempt,
        saveRoadmap,
        toggleRoadmapStep,
        toggleStudyGoal,
        addStudyGoal,
        publishAnnouncement,
        markNotificationRead,
        markAllNotificationsRead,
        updateProfile,
        markMateAiExplained,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
