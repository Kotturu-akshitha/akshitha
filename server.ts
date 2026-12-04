import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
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

function extractErrorDetails(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const status = typeof record.status === 'number' ? record.status : 500;
    const message =
      typeof record.message === 'string' ? record.message : 'Unexpected server error.';
    return { status: status >= 400 && status < 600 ? status : 500, message };
  }
  return { status: 500, message: String(err || 'Unexpected server error.') };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/coach/recommend', async (req: Request, res: Response) => {
  try {
    const { profile, skills, recentLogs, projects } = req.body ?? {};
    if (!profile || !Array.isArray(skills)) {
      res.status(400).json({ error: 'Invalid payload: profile and skills are required.' });
      return;
    }

    const ai = getAiClient();

    const condensedSkills = skills.map((s: Record<string, unknown>) => ({
      id: s.id,
      title: s.title,
      status: s.status,
      loggedHours: s.loggedHours,
      estimatedHours: s.estimatedHours,
      subModules: Array.isArray(s.subModules)
        ? s.subModules.map((m: Record<string, unknown>) => ({
            title: m.title,
            completed: m.completed,
          }))
        : [],
    }));

    const condensedLogs = Array.isArray(recentLogs)
      ? recentLogs.slice(0, 8).map((l: Record<string, unknown>) => ({
          date: l.date,
          skillTitle: l.skillTitle,
          durationMinutes: l.durationMinutes,
          reflection: l.reflection,
          confidence: l.confidence,
        }))
      : [];

    const condensedProjects = Array.isArray(projects)
      ? projects.map((p: Record<string, unknown>) => ({
          title: p.title,
          skillId: p.skillId,
          status: p.status,
          hasGithub: Boolean(p.githubUrl),
          hasDemo: Boolean(p.liveDemoUrl),
        }))
      : [];

    const prompt = [
      `Analyze this student's CareerOS learning state and produce a sharp, actionable "What's Next?" plan for today.`,
      `Student Profile: ${JSON.stringify(profile)}`,
      `Skill Roadmap: ${JSON.stringify(condensedSkills)}`,
      `Recent Study Logs & Reflections: ${JSON.stringify(condensedLogs)}`,
      `Proof-of-Work Projects: ${JSON.stringify(condensedProjects)}`,
      `Rules:`,
      `1. Pick the exact highest-leverage next sub-module or skill they should work on today (prioritize 'in_progress' skills with incomplete sub-modules, or unblock a stalling project).`,
      `2. Reference their actual recent reflection or hours logged in the rationale so it feels grounded.`,
      `3. Propose 1 concrete 30-60 minute practice problem or implementation drill they can do immediately.`,
      `4. Propose 1 specific Proof-of-Work project action (building, shipping, or adding a demo/GitHub link).`,
      `5. Keep every field concise, practical, and free of hype.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a pragmatic staff software engineer and career mentor inside CareerOS. Give crisp, specific, evidence-backed next steps based on the student study logs, skill gaps, and project status.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: {
              type: Type.STRING,
              description: 'Concise action headline (max 12 words).',
            },
            rationale: {
              type: Type.STRING,
              description: '2-sentence rationale referencing recent logs, confidence, or skill gaps.',
            },
            nextSkillId: {
              type: Type.STRING,
              description: 'Exact id of the recommended skill from the roadmap.',
            },
            nextSkillTitle: {
              type: Type.STRING,
              description: 'Title of the recommended skill.',
            },
            nextSubModule: {
              type: Type.STRING,
              description: 'Specific sub-module or focus topic to tackle today.',
            },
            estimatedMinutes: {
              type: Type.INTEGER,
              description: 'Recommended focus session length in minutes (e.g. 25 or 50).',
            },
            practiceProblem: {
              type: Type.STRING,
              description: 'One concrete coding or architecture drill to execute in this session.',
            },
            projectMilestone: {
              type: Type.STRING,
              description: 'Specific Proof-of-Work project milestone to advance next.',
            },
            readinessInsight: {
              type: Type.STRING,
              description: 'One quantitative insight about their weekly pace or portfolio readiness.',
            },
          },
          required: [
            'headline',
            'rationale',
            'nextSkillId',
            'nextSkillTitle',
            'nextSubModule',
            'estimatedMinutes',
            'practiceProblem',
            'projectMilestone',
            'readinessInsight',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      ...parsed,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const { status, message } = extractErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/roadmap/skill-gap', async (req: Request, res: Response) => {
  try {
    const { targetRole, currentLevel, timelineMonths, weeklyHours, backgroundNote } =
      req.body ?? {};
    if (!targetRole || !currentLevel) {
      res.status(400).json({ error: 'targetRole and currentLevel are required.' });
      return;
    }

    const ai = getAiClient();

    const prompt = [
      `Generate a personalized CareerOS skill gap analysis and 5-milestone learning roadmap.`,
      `Target Role: ${targetRole}`,
      `Current Level: ${currentLevel}`,
      `Target Timeline: ${timelineMonths ?? 6} months`,
      `Weekly Study Budget: ${weeklyHours ?? 12} hours/week`,
      backgroundNote ? `Student Background: ${backgroundNote}` : '',
      `Constraints:`,
      `- Produce 4 to 5 focused skill-gap dimensions comparing their current baseline vs target hiring bar.`,
      `- Produce 5 ordered roadmap milestones (skills) from foundational gaps to production mastery.`,
      `- Each skill must include 4 concrete sub-modules, realistic estimatedHours scaled to their timeline, 2 real official documentation URLs (e.g. developer.mozilla.org, react.dev, typescriptlang.org, postgresql.org, nodejs.org, docs.python.org, platform.openai.com, ai.google.dev, kubernetes.io), and 1 practical Proof-of-Work mini-project brief.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an engineering career architect. Output structured, realistic technical roadmaps with real official documentation links and portfolio-grade mini-projects.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: '2-sentence executive summary of the career transition strategy.',
            },
            gapAreas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  currentBaseline: { type: Type.STRING },
                  targetBenchmark: { type: Type.STRING },
                  priority: {
                    type: Type.STRING,
                    description: 'Must be High, Medium, or Foundation',
                  },
                  gapHours: { type: Type.INTEGER },
                  recommendation: { type: Type.STRING },
                },
                required: [
                  'area',
                  'currentBaseline',
                  'targetBenchmark',
                  'priority',
                  'gapHours',
                  'recommendation',
                ],
              },
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  estimatedHours: { type: Type.INTEGER },
                  subModules: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        estimatedHours: { type: Type.NUMBER },
                      },
                      required: ['title', 'estimatedHours'],
                    },
                  },
                  resources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        url: { type: Type.STRING },
                        type: { type: Type.STRING },
                      },
                      required: ['title', 'url', 'type'],
                    },
                  },
                  project: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      deliverables: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ['title', 'description', 'deliverables'],
                  },
                },
                required: [
                  'title',
                  'category',
                  'description',
                  'estimatedHours',
                  'subModules',
                  'resources',
                  'project',
                ],
              },
            },
          },
          required: ['summary', 'gapAreas', 'skills'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (error) {
    const { status, message } = extractErrorDetails(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
