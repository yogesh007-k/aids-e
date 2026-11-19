import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateResourceQualityScore,
  calculateUserVerifiedPoints,
  computeMissingResourceReport,
  computeWeakTopics,
  detectDuplicateResource,
  retrieveRelevantApprovedSources,
} from './logic';
import type {
  ContributionEntry,
  ExpectedResource,
  Resource,
  ResourceFeedback,
  TestAttempt,
} from '../types';

const sampleResource: Resource = {
  id: 'res-1',
  title: 'Operating Systems Deadlocks & Bankers Algorithm',
  description: 'Comprehensive Unit 3 notes covering Coffman conditions, RAG, and Banker algorithm examples.',
  department: 'CSE',
  semester: 4,
  subject: 'Operating Systems',
  topic: 'Deadlocks',
  resourceType: 'Lecture Notes',
  format: 'PDF',
  fileName: 'os_deadlocks_v1.pdf',
  fileSize: '2.4 MB',
  pageCount: 14,
  extractedText: '[Page 3] Deadlock requires mutual exclusion, hold and wait, no preemption, and circular wait.',
  contentSearchEnabled: true,
  uploaderId: 'senior-1',
  uploaderName: 'Kavya Narayanan',
  uploaderRole: 'senior',
  createdAt: '2026-10-01T10:00:00Z',
  updatedAt: '2026-10-01T10:00:00Z',
  status: 'Approved',
  reviewedBy: 'Dr. Meera Raman',
  version: 1,
  versions: [],
  downloadCount: 42,
  bookmarkUserIds: [],
  reportedIssues: 0,
};

test('calculateResourceQualityScore rewards approved complete resources and penalizes reports', () => {
  const feedbacks: ResourceFeedback[] = [
    {
      id: 'fb-1',
      resourceId: 'res-1',
      resourceTitle: sampleResource.title,
      userId: 'junior-1',
      userName: 'Aarav',
      userRole: 'junior',
      rating: 5,
      comment: 'Very clear steps',
      suggestion: '',
      isIssueReport: false,
      moderatedStatus: 'Active',
      createdAt: '2026-10-02T10:00:00Z',
    },
  ];
  const calc = calculateResourceQualityScore(sampleResource, feedbacks);
  assert.equal(calc.score, 100);
  assert.equal(calc.averageRating, 5);

  const reported = calculateResourceQualityScore({ ...sampleResource, reportedIssues: 2 }, feedbacks);
  assert.equal(reported.score, 80);
});

test('detectDuplicateResource catches matching filename or title+subject excluding rejected', () => {
  const dup = detectDuplicateResource(
    'Operating Systems Deadlocks & Bankers Algorithm',
    'Operating Systems',
    'other.pdf',
    [sampleResource]
  );
  assert.equal(dup?.id, 'res-1');

  const noDupForRejected = detectDuplicateResource(
    'Operating Systems Deadlocks & Bankers Algorithm',
    'Operating Systems',
    'os_deadlocks_v1.pdf',
    [{ ...sampleResource, status: 'Rejected' }]
  );
  assert.equal(noDupForRejected, null);
});

test('computeMissingResourceReport only marks items missing from tutor expected checklist', () => {
  const emptyReport = computeMissingResourceReport([], [sampleResource]);
  assert.equal(emptyReport.totalExpected, 0);
  assert.equal(emptyReport.missingCount, 0);

  const checklist: ExpectedResource[] = [
    {
      id: 'exp-1',
      department: 'CSE',
      semester: 4,
      subject: 'Operating Systems',
      topic: 'Deadlocks',
      resourceType: 'Lecture Notes',
      createdByTutor: 'Dr. Meera Raman',
      createdAt: '2026-10-01T08:00:00Z',
    },
    {
      id: 'exp-2',
      department: 'CSE',
      semester: 4,
      subject: 'Operating Systems',
      topic: 'Virtual Memory',
      resourceType: 'Lecture Notes',
      createdByTutor: 'Dr. Meera Raman',
      createdAt: '2026-10-01T08:00:00Z',
    },
  ];
  const report = computeMissingResourceReport(checklist, [sampleResource]);
  assert.equal(report.totalExpected, 2);
  assert.equal(report.approvedCount, 1);
  assert.equal(report.missingCount, 1);
  assert.equal(report.completionPercentage, 50);
});

test('calculateUserVerifiedPoints excludes unverified or rejected contributions', () => {
  const entries: ContributionEntry[] = [
    {
      id: 'c-1',
      userId: 'senior-1',
      userName: 'Kavya',
      type: 'resource_approved',
      points: 50,
      description: 'Approved res-1',
      verified: true,
      createdAt: '2026-10-02T10:00:00Z',
    },
    {
      id: 'c-2',
      userId: 'senior-1',
      userName: 'Kavya',
      type: 'resource_approved',
      points: 50,
      description: 'Pending res-bad',
      verified: false,
      createdAt: '2026-10-03T10:00:00Z',
    },
  ];
  const points = calculateUserVerifiedPoints('senior-1', entries, [
    sampleResource,
    { ...sampleResource, id: 'res-bad', status: 'Rejected' },
  ]);
  assert.equal(points, 50);
});

test('computeWeakTopics detects topics below 70% from actual quiz attempts', () => {
  const attempts: TestAttempt[] = [
    {
      id: 'att-1',
      userId: 'junior-1',
      testId: 't-1',
      testTitle: 'OS Midsem',
      subject: 'Operating Systems',
      score: 3,
      totalQuestions: 5,
      percentage: 60,
      timeSpentSeconds: 300,
      topicBreakdown: [
        { topic: 'Deadlocks', correct: 1, total: 3 },
        { topic: 'CPU Scheduling', correct: 2, total: 2 },
      ],
      answers: [0, 1, 2, 0, 1],
      completedAt: '2026-10-05T10:00:00Z',
    },
  ];
  const weak = computeWeakTopics(attempts, 'junior-1');
  assert.equal(weak.length, 1);
  assert.equal(weak[0].topic, 'Deadlocks');
  assert.equal(weak[0].accuracyPercent, 33);
});

test('retrieveRelevantApprovedSources never returns pending or rejected files', () => {
  const pending: Resource = { ...sampleResource, id: 'res-pending', status: 'Pending' };
  const refs = retrieveRelevantApprovedSources(
    'What are the four conditions for deadlock?',
    'Operating Systems',
    [pending, sampleResource]
  );
  assert.equal(refs.length, 1);
  assert.equal(refs[0].resourceId, 'res-1');
});
