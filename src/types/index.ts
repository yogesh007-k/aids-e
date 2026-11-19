export type UserRole = 'junior' | 'senior' | 'tutor';

export type ResourceStatus = 'Pending' | 'Approved' | 'Rejected' | 'Failed' | 'Incomplete';

export type ResourceType =
  | 'Lecture Notes'
  | 'Previous Year Question Paper'
  | 'Important Questions'
  | 'Lab Manual'
  | 'Slide Deck'
  | 'Cheat Sheet';

export type FileFormat = 'PDF' | 'PPT' | 'PPTX' | 'DOC' | 'DOCX' | 'TXT' | 'PNG' | 'JPG';

export type DoubtLanguage = 'English' | 'Tamil' | 'Tanglish';

export type DoubtStatus = 'Open' | 'Answered' | 'Resolved';

export type BookingStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Rescheduled' | 'Completed';

export type ExternalLinkCategory =
  | 'YouTube Video'
  | 'Documentation'
  | 'Online Course'
  | 'Tutorial'
  | 'Educational Website';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  semester: number;
  avatarUrl?: string;
  bio: string;
  skills: string[];
  subjects: string[];
  expertise: string[];
  availability: string;
  learningGoal?: string;
  studyHoursPerWeek?: number;
  points: number;
  weeklyPoints: number;
  monthlyPoints: number;
  badges: string[];
  joinedAt: string;
}

export interface QualityReason {
  label: string;
  points: number;
  maxPoints: number;
  met: boolean;
  detail: string;
}

export interface ResourceVersion {
  version: number;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  changelog: string;
}

export interface Resource {
  id: string;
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
  uploaderId: string;
  uploaderName: string;
  uploaderRole: UserRole;
  createdAt: string;
  updatedAt: string;
  status: ResourceStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  version: number;
  versions: ResourceVersion[];
  downloadCount: number;
  bookmarkUserIds: string[];
  isDuplicateOf?: string;
  reportedIssues: number;
  fileDataUrl?: string;
}

export interface ResourceFeedback {
  id: string;
  resourceId: string;
  resourceTitle: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  rating: number;
  comment: string;
  suggestion: string;
  isIssueReport: boolean;
  issueType?: 'Incorrect Content' | 'Outdated Syllabus' | 'Formatting Issue' | 'Other';
  moderatedStatus: 'Active' | 'Hidden' | 'Resolved';
  createdAt: string;
}

export interface SourceReference {
  resourceId: string;
  resourceTitle: string;
  subject: string;
  pageRef: string;
  snippet: string;
}

export interface DoubtReply {
  id: string;
  doubtId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  isTutorVerified: boolean;
  helpfulCount: number;
  helpfulUserIds: string[];
  createdAt: string;
}

export interface Doubt {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  semester: number;
  subject: string;
  topic: string;
  title: string;
  question: string;
  language: DoubtLanguage;
  attachedFileName?: string;
  aiExplanation?: string;
  aiSourceType?: 'gemini' | 'demo-fallback';
  sourceRefs: SourceReference[];
  routedToRole?: 'senior' | 'tutor';
  routedToUserId?: string;
  routedToUserName?: string;
  routingReason?: string;
  status: DoubtStatus;
  helpfulCount: number;
  reported: boolean;
  reportReason?: string;
  replies: DoubtReply[];
  createdAt: string;
}

export interface MentorshipBooking {
  id: string;
  juniorId: string;
  juniorName: string;
  seniorId: string;
  seniorName: string;
  subject: string;
  purpose: string;
  requestedDate: string;
  requestedTime: string;
  status: BookingStatus;
  seniorNote?: string;
  createdAt: string;
}

export interface ExpectedResource {
  id: string;
  department: string;
  semester: number;
  subject: string;
  topic: string;
  resourceType: ResourceType;
  createdByTutor: string;
  createdAt: string;
}

export interface ExternalLink {
  id: string;
  title: string;
  url: string;
  website: string;
  category: ExternalLinkCategory;
  department: string;
  semester: number;
  subject: string;
  description: string;
  submittedById: string;
  submittedByName: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason?: string;
  createdAt: string;
}

export interface MockTestQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
}

export interface MockTest {
  id: string;
  title: string;
  subject: string;
  semester: number;
  resourceId?: string;
  resourceTitle?: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  questions: MockTestQuestion[];
  generatedBy: 'gemini' | 'demo-bank';
  createdAt: string;
}

export interface TestAttempt {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  topicBreakdown: {
    topic: string;
    correct: number;
    total: number;
  }[];
  answers: number[];
  completedAt: string;
}

export interface RoadmapStep {
  id: string;
  week: number;
  milestoneLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  topic: string;
  goal: string;
  practiceActivity: string;
  recommendedResourceIds: string[];
  recommendedResourceTitles: string[];
  completed: boolean;
}

export interface LearningRoadmap {
  id: string;
  userId: string;
  department: string;
  semester: number;
  subject: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  learningGoal: string;
  hoursPerWeek: number;
  generatedBy: 'gemini' | 'demo-template';
  steps: RoadmapStep[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' or specific userId or role:'junior'|'senior'|'tutor'
  targetRole?: UserRole | 'all';
  category:
    | 'resource_approved'
    | 'resource_rejected'
    | 'new_material'
    | 'doubt_reply'
    | 'mentorship'
    | 'missing_file'
    | 'feedback'
    | 'announcement'
    | 'achievement';
  title: string;
  message: string;
  read: boolean;
  linkView?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  department: string;
  authorId: string;
  authorName: string;
  priority: 'Normal' | 'Important' | 'Exam Alert';
  createdAt: string;
}

export interface ContributionEntry {
  id: string;
  userId: string;
  userName: string;
  type: 'resource_approved' | 'helpful_answer' | 'mentorship_completed' | 'tutor_verified';
  points: number;
  description: string;
  verified: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  criteria: string;
  iconKey: string;
  earnedByUserIds: string[];
}

export interface StudyGoal {
  id: string;
  text: string;
  subject: string;
  completed: boolean;
}

export interface ExamDate {
  id: string;
  subject: string;
  code: string;
  dateISO: string;
}

export interface DemoFlowState {
  step1Uploaded: boolean;
  step2Approved: boolean;
  step3Downloaded: boolean;
  step4DoubtAsked: boolean;
  step5MateAiExplained: boolean;
  step6ReplyAdded: boolean;
  step7FeedbackSubmitted: boolean;
  step8PointsUpdated: boolean;
}
