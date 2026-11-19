import { DEMO_QUESTION_BANK } from '../data/seedData';
import type {
  DoubtLanguage,
  MockTestQuestion,
  Resource,
  RoadmapStep,
  SourceReference,
} from '../types';

export interface AskDoubtAIResult {
  answer: string;
  sourceType: 'gemini' | 'demo-fallback';
  needsHumanRouting: boolean;
  notice?: string;
}

export async function askDoubtWithAI(params: {
  question: string;
  subject: string;
  topic: string;
  language: DoubtLanguage;
  retrievedSources: SourceReference[];
  conversationHistory?: { role: string; text: string }[];
}): Promise<AskDoubtAIResult> {
  try {
    const res = await fetch('/api/ai/doubt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok && data.ok && data.answer) {
      return {
        answer: data.answer,
        sourceType: 'gemini',
        needsHumanRouting: Boolean(data.needsHumanRouting),
      };
    }
    return buildDemoDoubtFallback(params, data.message);
  } catch {
    return buildDemoDoubtFallback(params, 'Unable to reach server AI endpoint.');
  }
}

function buildDemoDoubtFallback(
  params: {
    question: string;
    subject: string;
    topic: string;
    language: DoubtLanguage;
    retrievedSources: SourceReference[];
  },
  reason?: string
): AskDoubtAIResult {
  const { question, subject, topic, language, retrievedSources } = params;
  const hasSources = retrievedSources.length > 0;
  const firstSource = retrievedSources[0];

  let explanation = '';
  if (language === 'Tanglish') {
    explanation = `Step 1 — Core Concept (${subject} · ${topic}):\nUngal question "${question.slice(0, 90)}" ku base concept-a simple-a paarkalam. ${
      hasSources
        ? `Approved notes "${firstSource.resourceTitle}" (${firstSource.pageRef}) padi: ${firstSource.snippet}`
        : `Indha topic-la unga syllabus fundamentals-um edge cases-um step-by-step-a check pannanum.`
    }\n\nStep 2 — Exam Tip:\nDefinitions ezhudhum pothu key conditions-ai bullet points-a ezhudhungal and small numerical trace kaatungal.\n\nStep 3 — Next Action:\nInnum clarity venum-na "Route to Senior / Tutor" button click panni verified human explanation vangalam.`;
  } else if (language === 'Tamil') {
    explanation = `படி 1 — அடிப்படை கருத்து (${subject} · ${topic}):\nஉங்கள் கேள்விக்கான விளக்கம்: ${
      hasSources
        ? `"${firstSource.resourceTitle}" (${firstSource.pageRef}) குறிப்பின் படி: ${firstSource.snippet}`
        : `${topic} பாடப்பகுதியின் முக்கிய விதிகள் மற்றும் எடுத்துக்காட்டுகளை படிப்படியாகப் பார்க்கலாம்.`
    }\n\nபடி 2 — தேர்வு குறிப்பு:\nமுக்கிய நிபந்தனைகளை வரிசைப்படுத்தி எழுதினால் முழு மதிப்பெண் பெறலாம்.\n\nபடி 3 — அடுத்த நடவடிக்கை:\nமேலும் சந்தேகம் இருந்தால் மூத்த மாணவர் அல்லது ஆசிரியருக்கு அனுப்பவும்.`;
  } else {
    explanation = `Step 1 — Concept Breakdown (${subject} · ${topic}):\n${
      hasSources
        ? `Based on the retrieved tutor-approved material "${firstSource.resourceTitle}" (${firstSource.pageRef}): ${firstSource.snippet}`
        : `No matching excerpt was found in currently indexed approved documents for "${topic}". Let's break down the foundational approach for your question.`
    }\n\nStep 2 — How to Apply in Exams:\nState the formal invariant or definition first, list boundary conditions, and verify with a concrete 3-step trace.\n\nStep 3 — Recommended Follow-up:\nIf you want a faculty-verified worked example, route this doubt directly to a ${subject} Senior Mentor or Tutor below.`;
  }

  return {
    answer: explanation,
    sourceType: 'demo-fallback',
    needsHumanRouting: !hasSources || question.toLowerCase().includes('example'),
    notice: reason || 'Demo Offline Explanation Mode active (live Gemini API unavailable).',
  };
}

export async function generateMockTestWithAI(params: {
  subject: string;
  semester: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  questionCount: number;
  resource?: Resource;
}): Promise<{ questions: MockTestQuestion[]; generatedBy: 'gemini' | 'demo-bank'; notice?: string }> {
  try {
    const res = await fetch('/api/ai/mock-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: params.subject,
        semester: params.semester,
        difficulty: params.difficulty,
        questionCount: params.questionCount,
        resourceTitle: params.resource?.title,
        resourceText: params.resource?.contentSearchEnabled ? params.resource.extractedText : undefined,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok && Array.isArray(data.questions)) {
      return { questions: data.questions, generatedBy: 'gemini' };
    }
    return buildDemoTestFallback(params.subject, params.questionCount, data.message);
  } catch {
    return buildDemoTestFallback(params.subject, params.questionCount, 'Server AI unreachable.');
  }
}

function buildDemoTestFallback(subject: string, count: number, notice?: string) {
  const bank =
    DEMO_QUESTION_BANK[subject] ||
    Object.values(DEMO_QUESTION_BANK).flat();
  const questions = bank.slice(0, Math.min(count, bank.length)).map((q, idx) => ({
    ...q,
    id: `${q.id}-${Date.now()}-${idx}`,
  }));
  return {
    questions,
    generatedBy: 'demo-bank' as const,
    notice: notice || 'Using verified Demo Question Bank.',
  };
}

export async function generateRoadmapWithAI(params: {
  department: string;
  semester: number;
  subject: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  learningGoal: string;
  hoursPerWeek: number;
  availableResources: Resource[];
}): Promise<{ steps: RoadmapStep[]; generatedBy: 'gemini' | 'demo-template'; notice?: string }> {
  try {
    const res = await fetch('/api/ai/roadmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        availableResourceTitles: params.availableResources.map((r) => r.title),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok && Array.isArray(data.steps)) {
      const steps: RoadmapStep[] = data.steps.map((s: any, idx: number) => ({
        id: `rm-step-${Date.now()}-${idx}`,
        week: Number(s.week) || idx + 1,
        milestoneLevel:
          s.milestoneLevel === 'Beginner' || s.milestoneLevel === 'Advanced'
            ? s.milestoneLevel
            : 'Intermediate',
        topic: String(s.topic || `Module ${idx + 1}`),
        goal: String(s.goal || ''),
        practiceActivity: String(s.practiceActivity || ''),
        recommendedResourceIds: params.availableResources.slice(0, 1).map((r) => r.id),
        recommendedResourceTitles: params.availableResources.slice(0, 1).map((r) => r.title),
        completed: false,
      }));
      return { steps, generatedBy: 'gemini' };
    }
    return buildDemoRoadmapFallback(params, data.message);
  } catch {
    return buildDemoRoadmapFallback(params, 'Server AI unreachable.');
  }
}

function buildDemoRoadmapFallback(
  params: {
    subject: string;
    skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
    learningGoal: string;
    hoursPerWeek: number;
    availableResources: Resource[];
  },
  notice?: string
) {
  const firstRes = params.availableResources[0];
  const steps: RoadmapStep[] = [
    {
      id: `rm-demo-${Date.now()}-1`,
      week: 1,
      milestoneLevel: 'Beginner',
      topic: `${params.subject}: Core Definitions & Architecture`,
      goal: `Build a solid foundation tailored to ${params.hoursPerWeek} hrs/week pace.`,
      practiceActivity: 'Read summary notes and create 10 flashcard definitions.',
      recommendedResourceIds: firstRes ? [firstRes.id] : [],
      recommendedResourceTitles: firstRes ? [firstRes.title] : ['Approved Campus Notes'],
      completed: false,
    },
    {
      id: `rm-demo-${Date.now()}-2`,
      week: 2,
      milestoneLevel: 'Intermediate',
      topic: `${params.subject}: Algorithms, Proofs & Problem Solving`,
      goal: `Solve standard university numericals aligned with "${params.learningGoal}".`,
      practiceActivity: 'Complete a 5-question Intermediate mock test in Mock Tests.',
      recommendedResourceIds: firstRes ? [firstRes.id] : [],
      recommendedResourceTitles: firstRes ? [firstRes.title] : ['PYQ Solved Pack'],
      completed: false,
    },
    {
      id: `rm-demo-${Date.now()}-3`,
      week: 3,
      milestoneLevel: 'Intermediate',
      topic: `${params.subject}: Edge Cases & Past Year Questions`,
      goal: 'Identify weak topics from mock test feedback and close conceptual gaps.',
      practiceActivity: 'Ask MATE AI or book a 20-min senior mentorship check-in.',
      recommendedResourceIds: [],
      recommendedResourceTitles: [],
      completed: false,
    },
    {
      id: `rm-demo-${Date.now()}-4`,
      week: 4,
      milestoneLevel: 'Advanced',
      topic: `${params.subject}: Timed Exam Simulation & Last-Minute Revision`,
      goal: 'Achieve >= 80% accuracy under timed exam pressure.',
      practiceActivity: 'Run Last-Minute Revision digest in Exam Preparation Command Centre.',
      recommendedResourceIds: [],
      recommendedResourceTitles: [],
      completed: false,
    },
  ];
  return {
    steps,
    generatedBy: 'demo-template' as const,
    notice: notice || 'Generated using structured Demo Roadmap builder.',
  };
}

export async function generateRevisionDigestWithAI(
  subject: string,
  resources: Resource[]
): Promise<{ sections: { heading: string; bullets: string[] }[]; sourceType: 'gemini' | 'demo-fallback' }> {
  try {
    const res = await fetch('/api/ai/revision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        resources: resources.map((r) => ({
          title: r.title,
          topic: r.topic,
          extractedText: r.contentSearchEnabled ? r.extractedText : r.description,
        })),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok && Array.isArray(data.sections) && data.sections.length > 0) {
      return { sections: data.sections, sourceType: 'gemini' };
    }
  } catch {
    // Fall through cleanly
  }

  const bulletsFromNotes = resources
    .flatMap((r) =>
      (r.contentSearchEnabled && r.extractedText ? r.extractedText.split('\n') : [r.description])
        .filter((line) => line.trim().length > 10)
        .slice(0, 2)
        .map((line) => `${r.topic}: ${line.trim()}`)
    )
    .slice(0, 6);

  return {
    sourceType: 'demo-fallback',
    sections: [
      {
        heading: `Key Concepts from Approved ${subject} Notes`,
        bullets:
          bulletsFromNotes.length > 0
            ? bulletsFromNotes
            : [`No extracted text found for ${subject} yet. Review uploaded descriptions and PYQs.`],
      },
      {
        heading: 'Exam Formulas & High-Yield Conditions',
        bullets: [
          'Always verify preconditions before applying an algorithm or theorem.',
          'Write down input constraints, complexity or safety sequence steps clearly for partial credit.',
        ],
      },
    ],
  };
}
