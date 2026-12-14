import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function cleanGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('503') || raw.toLowerCase().includes('unavailable') || raw.toLowerCase().includes('high demand')) {
    return 'Gemini API is temporarily experiencing high demand (503). Using verified Demo Fallback.';
  }
  if (raw.includes('timeout')) {
    return 'Gemini API request timed out. Using verified Demo Fallback.';
  }
  return 'Gemini API unavailable right now. Using verified Demo Fallback.';
}

async function withTimeout<T>(promise: Promise<T>, ms = 8000): Promise<T> {
  return await Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini request timeout')), ms)
    ),
  ]);
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const aiReady = Boolean(getGeminiClient());
    res.json({
      status: 'ok',
      aiConfigured: aiReady,
      model: MODEL_NAME,
    });
  });

  // 1. Academic Doubt Clarification & MATE AI Assistant
  app.post('/api/ai/doubt', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        ok: false,
        fallbackAvailable: true,
        reason: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'Gemini API key is not configured on the server. Using verified Demo Fallback.',
      });
    }

    const { question, subject, topic, language, retrievedSources, conversationHistory } = req.body ?? {};
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ ok: false, message: 'Question text is required.' });
    }

    const sourceBlock =
      Array.isArray(retrievedSources) && retrievedSources.length > 0
        ? retrievedSources
            .map(
              (s: { resourceTitle: string; pageRef: string; snippet: string }, idx: number) =>
                `Source ${idx + 1}: "${s.resourceTitle}" (${s.pageRef})\nExcerpt: ${s.snippet}`
            )
            .join('\n\n')
        : 'No matching tutor-approved document excerpts were retrieved for this query.';

    const historyText =
      Array.isArray(conversationHistory) && conversationHistory.length > 0
        ? conversationHistory
            .slice(-6)
            .map((m: { role: string; text: string }) => `${m.role}: ${m.text}`)
            .join('\n')
        : '';

    const systemInstruction = `You are MATE AI, the academic companion for SENI MATE.
Respond in the requested language: ${language || 'English'}.
- If Tanglish is requested, blend natural Tamil conversational structure written in Latin script with clear English technical terms.
- If Tamil is requested, write clear academic Tamil script while keeping standard technical terms clear.
- Provide a structured, step-by-step academic explanation.
- CRITICAL GROUNDING RULE: Only cite or mention source resource names and page references that appear verbatim in the "Retrieved Approved Sources" section below. Never invent document citations or claim an answer came from a file unless it is listed there.
- Keep your response concise, practical, and easy to study from.`;

    const prompt = `Subject: ${subject || 'General Academic'}
Topic: ${topic || 'General'}
${historyText ? `Recent conversation:\n${historyText}\n\n` : ''}Retrieved Approved Sources:
${sourceBlock}

Student Question:
${question}`;

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const answer = response.text?.trim();
      if (!answer) {
        return res.status(200).json({
          ok: false,
          fallbackAvailable: true,
          message: 'Gemini returned an empty response. Using verified Demo Fallback.',
        });
      }

      return res.json({
        ok: true,
        answer,
        needsHumanRouting:
          answer.toLowerCase().includes('no matching tutor-approved') ||
          question.toLowerCase().includes('exam') ||
          question.toLowerCase().includes('verify'),
      });
    } catch (error) {
      const msg = cleanGeminiError(error);
      console.warn('Gemini /api/ai/doubt fallback:', error instanceof Error ? error.message : error);
      return res.status(200).json({
        ok: false,
        fallbackAvailable: true,
        message: msg,
      });
    }
  });

  // 2. AI Mock Test Generator (Structured JSON)
  app.post('/api/ai/mock-test', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        ok: false,
        fallbackAvailable: true,
        reason: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'Gemini API key is not configured. Using verified Demo Question Bank.',
      });
    }

    const { subject, semester, difficulty, questionCount, resourceTitle, resourceText } = req.body ?? {};
    const count = Math.min(8, Math.max(3, Number(questionCount) || 5));

    const prompt = `Generate ${count} multiple-choice questions for a college undergraduate exam.
Subject: ${subject || 'Operating Systems'}
Semester: ${semester || 4}
Difficulty: ${difficulty || 'Intermediate'}
${resourceTitle ? `Primary Source Material: ${resourceTitle}` : ''}
${resourceText ? `Excerpt from approved notes:\n${String(resourceText).slice(0, 3000)}` : ''}

Each question must have exactly 4 distinct options, a valid correctIndex (0-3), a clear concise explanation, and a short topic label.`;

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  topic: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
              },
            },
          },
        })
      );

      const raw = (response.text ?? '[]').trim();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return res.status(200).json({ ok: false, fallbackAvailable: true, message: 'Invalid MCQ payload from Gemini. Using verified Demo Question Bank.' });
      }

      const normalized = parsed.map((q, idx) => ({
        id: `ai-q-${Date.now()}-${idx}`,
        question: String(q.question || ''),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['A', 'B', 'C', 'D'],
        correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex) || 0)),
        explanation: String(q.explanation || ''),
        topic: String(q.topic || subject || 'Core Concepts'),
      }));

      return res.json({ ok: true, questions: normalized });
    } catch (error) {
      const msg = cleanGeminiError(error);
      console.warn('Gemini /api/ai/mock-test fallback:', error instanceof Error ? error.message : error);
      return res.status(200).json({ ok: false, fallbackAvailable: true, message: msg });
    }
  });

  // 3. AI Personalized Learning Roadmap Generator
  app.post('/api/ai/roadmap', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        ok: false,
        fallbackAvailable: true,
        reason: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'Gemini API key is not configured. Using structured Demo Roadmap builder.',
      });
    }

    const { department, semester, subject, skillLevel, learningGoal, hoursPerWeek, availableResourceTitles } =
      req.body ?? {};

    const prompt = `Create a 4-week personalized college study roadmap.
Department: ${department || 'CSE'}
Semester: ${semester || 4}
Subject: ${subject || 'Operating Systems'}
Current Skill Level: ${skillLevel || 'Intermediate'}
Learning Goal: ${learningGoal || 'Master core syllabus and previous-year exam questions'}
Available Study Time: ${hoursPerWeek || 8} hours/week
Available Approved Resources: ${Array.isArray(availableResourceTitles) ? availableResourceTitles.join(', ') : 'Standard syllabus notes'}

Return 4 progressive weekly steps spanning Beginner, Intermediate, and Advanced milestones.`;

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  week: { type: Type.INTEGER },
                  milestoneLevel: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  practiceActivity: { type: Type.STRING },
                },
                required: ['week', 'milestoneLevel', 'topic', 'goal', 'practiceActivity'],
              },
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '[]').trim());
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return res.status(200).json({ ok: false, fallbackAvailable: true, message: 'Invalid roadmap payload from Gemini. Using Demo Roadmap builder.' });
      }
      return res.json({ ok: true, steps: parsed });
    } catch (error) {
      const msg = cleanGeminiError(error);
      console.warn('Gemini /api/ai/roadmap fallback:', error instanceof Error ? error.message : error);
      return res.status(200).json({ ok: false, fallbackAvailable: true, message: msg });
    }
  });

  // 4. Last-Minute Revision Synthesizer
  app.post('/api/ai/revision', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(200).json({
        ok: false,
        fallbackAvailable: true,
        reason: 'GEMINI_API_KEY_NOT_CONFIGURED',
        message: 'Gemini API key is not configured. Using structured notes summary.',
      });
    }

    const { subject, resources } = req.body ?? {};
    const notesText = Array.isArray(resources)
      ? resources
          .map((r: { title: string; topic: string; extractedText: string }) =>
            `Title: ${r.title} (${r.topic})\nContent: ${r.extractedText || 'No extracted text.'}`
          )
          .join('\n---\n')
          .slice(0, 5000)
      : '';

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Organize these approved ${subject || 'academic'} notes into 3 concise Last-Minute Revision sections (Key Definitions, Exam Formulas & Conditions, Common Mistakes to Avoid). Only reference facts present in the notes:\n\n${notesText}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['heading', 'bullets'],
              },
            },
          },
        })
      );

      const sections = JSON.parse((response.text ?? '[]').trim());
      return res.json({ ok: true, sections });
    } catch (error) {
      return res.status(200).json({ ok: false, fallbackAvailable: true, message: cleanGeminiError(error) });
    }
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SENI MATE server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SENI MATE server:', err);
  process.exit(1);
});
