import type {
  ContributionEntry,
  Doubt,
  ExpectedResource,
  ExternalLink,
  QualityReason,
  Resource,
  ResourceFeedback,
  SourceReference,
  TestAttempt,
  User,
} from '../types';

export interface QualityCalculation {
  score: number;
  reasons: QualityReason[];
  averageRating: number | null;
  ratingCount: number;
}

/**
 * Computes a transparent 0-100 quality score from verifiable signals only.
 * Never fabricates AI judgement as a fact.
 */
export function calculateResourceQualityScore(
  resource: Resource,
  feedbacks: ResourceFeedback[]
): QualityCalculation {
  const relevantFeedbacks = feedbacks.filter(
    (f) => f.resourceId === resource.id && f.moderatedStatus !== 'Hidden'
  );
  const ratingCount = relevantFeedbacks.length;
  const averageRating =
    ratingCount > 0
      ? Number(
          (
            relevantFeedbacks.reduce((sum, item) => sum + item.rating, 0) /
            ratingCount
          ).toFixed(1)
        )
      : null;

  const isApproved = resource.status === 'Approved';
  const hasCompleteDescription = resource.description.trim().length >= 40;
  const hasCompleteMetadata =
    Boolean(resource.department.trim()) &&
    resource.semester >= 1 &&
    resource.semester <= 8 &&
    Boolean(resource.subject.trim()) &&
    Boolean(resource.topic.trim());
  const isReadable = resource.contentSearchEnabled && resource.extractedText.trim().length >= 60;
  const hasGoodFeedback = averageRating !== null && averageRating >= 4.0;
  const isVerifiedByTutor = isApproved && Boolean(resource.reviewedBy);

  const reasons: QualityReason[] = [
    {
      label: 'Tutor Approval',
      points: isApproved ? 30 : 0,
      maxPoints: 30,
      met: isApproved,
      detail: isApproved
        ? `Approved by ${resource.reviewedBy || 'Faculty Tutor'}`
        : `Current status is ${resource.status}`,
    },
    {
      label: 'Description Completeness',
      points: hasCompleteDescription ? 15 : 5,
      maxPoints: 15,
      met: hasCompleteDescription,
      detail: hasCompleteDescription
        ? 'Clear syllabus summary provided (40+ chars)'
        : 'Brief description (< 40 chars)',
    },
    {
      label: 'Subject Metadata Accuracy',
      points: hasCompleteMetadata ? 15 : 0,
      maxPoints: 15,
      met: hasCompleteMetadata,
      detail: hasCompleteMetadata
        ? `${resource.department} · Sem ${resource.semester} · ${resource.subject}`
        : 'Missing department, semester, subject, or topic',
    },
    {
      label: 'Student Feedback Rating',
      points:
        averageRating === null
          ? 10
          : Math.round((averageRating / 5) * 20),
      maxPoints: 20,
      met: hasGoodFeedback,
      detail:
        averageRating === null
          ? 'No student reviews yet (baseline 10/20)'
          : `${averageRating}/5 average across ${ratingCount} review(s)`,
    },
    {
      label: 'Text Readability & Indexing',
      points: isReadable ? 10 : 0,
      maxPoints: 10,
      met: isReadable,
      detail: isReadable
        ? 'Text extracted for smart search and AI citations'
        : 'Content text extraction unavailable for this file',
    },
    {
      label: 'Tutor Verification Sign-off',
      points: isVerifiedByTutor ? 10 : 0,
      maxPoints: 10,
      met: isVerifiedByTutor,
      detail: isVerifiedByTutor ? 'Verified against curriculum checklist' : 'Awaiting tutor verification',
    },
  ];

  const rawSum = reasons.reduce((sum, r) => sum + r.points, 0);
  const penalty = Math.min(30, resource.reportedIssues * 10);
  const finalScore = Math.max(0, Math.min(100, rawSum - penalty));

  return {
    score: finalScore,
    reasons,
    averageRating,
    ratingCount,
  };
}

/**
 * Detects duplicate or version-upgrade candidate resources by title, filename, or topic+subject.
 */
export function detectDuplicateResource(
  title: string,
  subject: string,
  fileName: string,
  existingResources: Resource[]
): Resource | null {
  const normTitle = title.trim().toLowerCase();
  const normSubj = subject.trim().toLowerCase();
  const normFile = fileName.trim().toLowerCase();

  for (const r of existingResources) {
    if (r.status === 'Rejected') continue;
    const sameFile = normFile && r.fileName.trim().toLowerCase() === normFile;
    const sameTitleAndSubj =
      normTitle &&
      r.title.trim().toLowerCase() === normTitle &&
      r.subject.trim().toLowerCase() === normSubj;
    if (sameFile || sameTitleAndSubj) {
      return r;
    }
  }
  return null;
}

export interface MissingChecklistItemStatus {
  expected: ExpectedResource;
  state: 'Approved' | 'Pending' | 'Rejected' | 'Incomplete' | 'Missing';
  matchedResource?: Resource;
}

export interface MissingResourceReport {
  totalExpected: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  incompleteCount: number;
  missingCount: number;
  completionPercentage: number;
  items: MissingChecklistItemStatus[];
}

/**
 * Compares ONLY tutor-created expected checklist items against actual uploads.
 * Never marks a resource missing unless a tutor created the expected checklist entry.
 */
export function computeMissingResourceReport(
  expectedChecklist: ExpectedResource[],
  resources: Resource[]
): MissingResourceReport {
  if (expectedChecklist.length === 0) {
    return {
      totalExpected: 0,
      approvedCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      incompleteCount: 0,
      missingCount: 0,
      completionPercentage: 100,
      items: [],
    };
  }

  const items: MissingChecklistItemStatus[] = expectedChecklist.map((exp) => {
    const matches = resources.filter(
      (r) =>
        r.department.toLowerCase() === exp.department.toLowerCase() &&
        r.semester === exp.semester &&
        r.subject.toLowerCase() === exp.subject.toLowerCase() &&
        r.topic.toLowerCase() === exp.topic.toLowerCase() &&
        r.resourceType === exp.resourceType
    );

    const approved = matches.find((m) => m.status === 'Approved');
    if (approved) return { expected: exp, state: 'Approved', matchedResource: approved };

    const pending = matches.find((m) => m.status === 'Pending');
    if (pending) return { expected: exp, state: 'Pending', matchedResource: pending };

    const incomplete = matches.find((m) => m.status === 'Incomplete' || m.status === 'Failed');
    if (incomplete) return { expected: exp, state: 'Incomplete', matchedResource: incomplete };

    const rejected = matches.find((m) => m.status === 'Rejected');
    if (rejected) return { expected: exp, state: 'Rejected', matchedResource: rejected };

    return { expected: exp, state: 'Missing' };
  });

  const approvedCount = items.filter((i) => i.state === 'Approved').length;
  const pendingCount = items.filter((i) => i.state === 'Pending').length;
  const rejectedCount = items.filter((i) => i.state === 'Rejected').length;
  const incompleteCount = items.filter((i) => i.state === 'Incomplete').length;
  const missingCount = items.filter((i) => i.state === 'Missing').length;

  const completionPercentage = Math.round((approvedCount / expectedChecklist.length) * 100);

  return {
    totalExpected: expectedChecklist.length,
    approvedCount,
    pendingCount,
    rejectedCount,
    incompleteCount,
    missingCount,
    completionPercentage,
    items,
  };
}

/**
 * Computes verified contribution points. Rejects unverified, rejected, or duplicate awards.
 */
export function calculateUserVerifiedPoints(
  userId: string,
  contributions: ContributionEntry[],
  resources: Resource[]
): number {
  const rejectedOrDupIds = new Set(
    resources
      .filter((r) => r.status === 'Rejected' || Boolean(r.isDuplicateOf))
      .map((r) => r.id)
  );

  return contributions
    .filter((c) => {
      if (c.userId !== userId || !c.verified) return false;
      // Defensive check: ensure description never references a rejected/duplicate resource id
      for (const badId of rejectedOrDupIds) {
        if (c.description.includes(badId)) return false;
      }
      return true;
    })
    .reduce((sum, c) => sum + c.points, 0);
}

export interface WeakTopicSummary {
  topic: string;
  subject: string;
  accuracyPercent: number;
  attemptsCount: number;
}

/**
 * Identifies weak topics (< 70% accuracy) strictly from actual quiz/mock test results.
 */
export function computeWeakTopics(attempts: TestAttempt[], userId: string): WeakTopicSummary[] {
  const userAttempts = attempts.filter((a) => a.userId === userId);
  const map = new Map<string, { topic: string; subject: string; correct: number; total: number; attemptsCount: number }>();

  for (const attempt of userAttempts) {
    for (const tb of attempt.topicBreakdown) {
      const key = `${attempt.subject}::${tb.topic}`;
      const prev = map.get(key) || {
        topic: tb.topic,
        subject: attempt.subject,
        correct: 0,
        total: 0,
        attemptsCount: 0,
      };
      prev.correct += tb.correct;
      prev.total += tb.total;
      prev.attemptsCount += 1;
      map.set(key, prev);
    }
  }

  const weak: WeakTopicSummary[] = [];
  for (const entry of map.values()) {
    if (entry.total === 0) continue;
    const accuracyPercent = Math.round((entry.correct / entry.total) * 100);
    if (accuracyPercent < 70) {
      weak.push({
        topic: entry.topic,
        subject: entry.subject,
        accuracyPercent,
        attemptsCount: entry.attemptsCount,
      });
    }
  }

  return weak.sort((a, b) => a.accuracyPercent - b.accuracyPercent);
}

export interface StudyMatchResult {
  recommendedMentors: { mentor: User; reasons: string[]; matchScore: number }[];
  recommendedResources: { resource: Resource; reasons: string[]; matchScore: number }[];
}

/**
 * Smart Study Match: pairs juniors with relevant senior mentors and approved resources
 * with transparent explanations for why each match appears.
 */
export function computeSmartStudyMatches(
  student: User,
  users: User[],
  resources: Resource[],
  attempts: TestAttempt[],
  doubts: Doubt[]
): StudyMatchResult {
  const weakTopics = computeWeakTopics(attempts, student.id);
  const studentDoubts = doubts.filter((d) => d.studentId === student.id);
  const doubtSubjects = new Set(studentDoubts.map((d) => d.subject.toLowerCase()));
  const doubtTopics = new Set(studentDoubts.map((d) => d.topic.toLowerCase()));
  const studentSubjects = new Set(student.subjects.map((s) => s.toLowerCase()));

  const approvedResources = resources.filter((r) => r.status === 'Approved');

  const recommendedResources = approvedResources
    .map((res) => {
      const reasons: string[] = [];
      let score = 0;

      if (res.department.toLowerCase() === student.department.toLowerCase()) {
        score += 20;
        reasons.push(`Matches your ${student.department} department`);
      }
      if (res.semester === student.semester) {
        score += 20;
        reasons.push(`Tailored for Semester ${student.semester}`);
      }
      if (studentSubjects.has(res.subject.toLowerCase())) {
        score += 25;
        reasons.push(`Covers your enrolled subject (${res.subject})`);
      }
      const weakMatch = weakTopics.find(
        (w) =>
          w.subject.toLowerCase() === res.subject.toLowerCase() &&
          (res.topic.toLowerCase().includes(w.topic.toLowerCase()) ||
            w.topic.toLowerCase().includes(res.topic.toLowerCase()))
      );
      if (weakMatch) {
        score += 35;
        reasons.push(`Targets your weak mock-test topic: ${weakMatch.topic} (${weakMatch.accuracyPercent}%)`);
      }
      if (doubtSubjects.has(res.subject.toLowerCase()) || doubtTopics.has(res.topic.toLowerCase())) {
        score += 20;
        reasons.push(`Relates to your recent doubts in ${res.topic}`);
      }
      if (student.learningGoal && res.title.toLowerCase().includes(student.learningGoal.toLowerCase().split(' ')[0])) {
        score += 10;
        reasons.push('Supports your active learning goal');
      }

      if (reasons.length === 0) {
        reasons.push(`Popular verified ${res.subject} resource`);
      }

      return { resource: res, reasons, matchScore: score };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);

  const seniors = users.filter((u) => u.role === 'senior');
  const recommendedMentors = seniors
    .map((mentor) => {
      const reasons: string[] = [];
      let score = 0;

      if (mentor.department.toLowerCase() === student.department.toLowerCase()) {
        score += 25;
        reasons.push(`Senior in ${mentor.department}`);
      }
      const overlappingSubjects = mentor.subjects.filter((s) =>
        studentSubjects.has(s.toLowerCase()) || doubtSubjects.has(s.toLowerCase())
      );
      if (overlappingSubjects.length > 0) {
        score += 35;
        reasons.push(`Mentors in ${overlappingSubjects.slice(0, 2).join(', ')}`);
      }
      const weakMentorMatch = weakTopics.find((w) =>
        mentor.subjects.some((ms) => ms.toLowerCase() === w.subject.toLowerCase()) ||
        mentor.expertise.some((ex) => ex.toLowerCase().includes(w.topic.toLowerCase()))
      );
      if (weakMentorMatch) {
        score += 30;
        reasons.push(`Expertise aligns with your weak area: ${weakMentorMatch.subject}`);
      }
      if (mentor.points >= 200) {
        score += 10;
        reasons.push(`Top campus contributor (${mentor.points} pts)`);
      }

      if (reasons.length === 0) {
        reasons.push(`Available ${mentor.availability}`);
      }

      return { mentor, reasons, matchScore: score };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  return { recommendedMentors, recommendedResources };
}

/**
 * Retrieves grounded source references from approved resources for AI Doubt Clarification.
 * Never fabricates citations for files without matching text/metadata.
 */
export function retrieveRelevantApprovedSources(
  question: string,
  subject: string,
  resources: Resource[]
): SourceReference[] {
  const approved = resources.filter((r) => r.status === 'Approved');
  const keywords = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);

  const scored = approved
    .map((r) => {
      let relevance = 0;
      const subjMatch = subject && r.subject.toLowerCase().includes(subject.toLowerCase());
      if (subjMatch) relevance += 10;

      const haystack = `${r.title} ${r.topic} ${r.subject} ${r.contentSearchEnabled ? r.extractedText : ''}`.toLowerCase();
      let matchedKeyword = '';
      for (const kw of keywords) {
        if (haystack.includes(kw)) {
          relevance += 3;
          if (!matchedKeyword) matchedKeyword = kw;
        }
      }

      let snippet = '';
      let pageRef = 'Metadata match';
      if (r.contentSearchEnabled && r.extractedText.trim()) {
        const lines = r.extractedText.split('\n').filter((l) => l.trim().length > 0);
        let bestLine = lines[0] || r.extractedText.slice(0, 140);
        let bestLineScore = -1;
        lines.forEach((line, idx) => {
          const lowerLine = line.toLowerCase();
          const lineHits = keywords.reduce((acc, kw) => acc + (lowerLine.includes(kw) ? 1 : 0), 0);
          if (lineHits > bestLineScore) {
            bestLineScore = lineHits;
            bestLine = line;
            const pageMatch = line.match(/\[Page\s+(\d+)\]/i);
            pageRef = pageMatch ? `Page ${pageMatch[1]}` : `Section ${idx + 1} (p. 1–${r.pageCount})`;
          }
        });
        snippet = bestLine.slice(0, 180);
      } else {
        snippet = `${r.title} (${r.topic}) — content extraction not enabled for ${r.format} file.`;
      }

      return {
        relevance,
        ref: {
          resourceId: r.id,
          resourceTitle: r.title,
          subject: r.subject,
          pageRef,
          snippet,
        },
      };
    })
    .filter((item) => item.relevance >= 10 || item.relevance >= 6)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 3);

  return scored.map((s) => s.ref);
}

export interface GlobalSearchFilters {
  department?: string;
  semester?: string;
  subject?: string;
  type?: 'all' | 'resources' | 'pyqs' | 'discussions' | 'links';
}

export interface GlobalSearchResult {
  resources: { item: Resource; matchedInContent: boolean; contentDisabledNotice: boolean }[];
  discussions: Doubt[];
  externalLinks: ExternalLink[];
}

export function searchKnowledgeBase(
  query: string,
  filters: GlobalSearchFilters,
  resources: Resource[],
  doubts: Doubt[],
  externalLinks: ExternalLink[],
  onlyApprovedResources: boolean
): GlobalSearchResult {
  const q = query.trim().toLowerCase();

  const matchesMeta = (dept: string, sem: number, subj: string) => {
    if (filters.department && filters.department !== 'All' && dept !== filters.department) {
      return false;
    }
    if (filters.semester && filters.semester !== 'All' && String(sem) !== filters.semester) {
      return false;
    }
    if (filters.subject && filters.subject !== 'All' && subj !== filters.subject) {
      return false;
    }
    return true;
  };

  const filteredResources = resources
    .filter((r) => (onlyApprovedResources ? r.status === 'Approved' : true))
    .filter((r) => {
      if (filters.type === 'pyqs' && r.resourceType !== 'Previous Year Question Paper') {
        return false;
      }
      if (filters.type && filters.type !== 'all' && filters.type !== 'resources' && filters.type !== 'pyqs') {
        return false;
      }
      return matchesMeta(r.department, r.semester, r.subject);
    })
    .map((r) => {
      const metaHaystack = `${r.title} ${r.description} ${r.subject} ${r.topic} ${r.department} sem ${r.semester} ${r.uploaderName} ${r.resourceType}`.toLowerCase();
      const matchedInMeta = !q || metaHaystack.includes(q);
      const matchedInContent =
        Boolean(q) && r.contentSearchEnabled && r.extractedText.toLowerCase().includes(q);
      const contentDisabledNotice = !r.contentSearchEnabled;
      return {
        item: r,
        matched: matchedInMeta || matchedInContent,
        matchedInContent,
        contentDisabledNotice,
      };
    })
    .filter((x) => x.matched)
    .map(({ item, matchedInContent, contentDisabledNotice }) => ({
      item,
      matchedInContent,
      contentDisabledNotice,
    }));

  const filteredDiscussions =
    filters.type && filters.type !== 'all' && filters.type !== 'discussions'
      ? []
      : doubts.filter((d) => {
          if (!matchesMeta(d.department, d.semester, d.subject)) return false;
          if (!q) return true;
          const haystack = `${d.title} ${d.question} ${d.subject} ${d.topic} ${d.studentName}`.toLowerCase();
          return haystack.includes(q);
        });

  const filteredLinks =
    filters.type && filters.type !== 'all' && filters.type !== 'links'
      ? []
      : externalLinks
          .filter((l) => (onlyApprovedResources ? l.status === 'Approved' : true))
          .filter((l) => matchesMeta(l.department, l.semester, l.subject))
          .filter((l) => {
            if (!q) return true;
            const haystack = `${l.title} ${l.website} ${l.subject} ${l.description} ${l.submittedByName}`.toLowerCase();
            return haystack.includes(q);
          });

  return {
    resources: filteredResources,
    discussions: filteredDiscussions,
    externalLinks: filteredLinks,
  };
}
