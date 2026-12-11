import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  MINI_AI_SYSTEM_INSTRUCTION,
  parseStructuredAssistantJson,
  validateChatPayload,
} from './src/utils/assistantPrompt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    badge: {
      type: Type.STRING,
      description: 'Short 2-5 word topic eyebrow label.',
    },
    reply: {
      type: Type.STRING,
      description:
        'Flexible, natural, executive-friendly response text tailored to the user question.',
    },
    metrics: {
      type: Type.ARRAY,
      description: 'Optional 0-3 concise verified KPI highlights relevant to the reply.',
      items: {
        type: Type.OBJECT,
        properties: {
          value: { type: Type.STRING, description: 'Short KPI value (e.g. "36 Forms", "-75%").' },
          label: { type: Type.STRING, description: 'Short KPI label (e.g. "Comin Asia EPC").' },
        },
        required: ['value', 'label'],
      },
    },
    followUps: {
      type: Type.ARRAY,
      description: '2-3 specific, natural follow-up prompt suggestions.',
      items: { type: Type.STRING },
    },
    sectionId: {
      type: Type.STRING,
      description:
        'Optional matching portfolio section ID: about, skills, research, regional-rollout, projects, experience, gallery, or contact.',
    },
    externalUrl: {
      type: Type.STRING,
      description:
        'Optional verified URL (DOI https://doi.org/10.5682/9786062822002 or LinkedIn).',
    },
    externalLabel: {
      type: Type.STRING,
      description: 'Optional short label for externalUrl.',
    },
  },
  required: ['badge', 'reply', 'followUps'],
};

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
let primaryCooldownUntil = 0;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/assistant/chat', async (req, res) => {
    const validation = validateChatPayload(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Live AI service is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { message, history } = validation.data;

    const contents = [
      ...history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    const callModel = async (model: string) =>
      ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: MINI_AI_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });

    const isTransientUnavailable = (err: unknown): boolean => {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const msg = err instanceof Error ? err.message : String(err);
      return status === 503 || status === 500 || /UNAVAILABLE|high demand|overloaded/i.test(msg);
    };

    const isQuotaExceeded = (err: unknown): boolean => {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const msg = err instanceof Error ? err.message : String(err);
      return status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg);
    };

    try {
      let response;
      const now = Date.now();
      if (now < primaryCooldownUntil) {
        response = await callModel(FALLBACK_MODEL);
      } else {
        try {
          response = await callModel(PRIMARY_MODEL);
        } catch (primaryErr: unknown) {
          if (!isTransientUnavailable(primaryErr) && !isQuotaExceeded(primaryErr)) {
            throw primaryErr;
          }
          // Pause primary retries for 60s during high-demand or primary quota limits and fail over cleanly
          primaryCooldownUntil = Date.now() + 60_000;
          response = await callModel(FALLBACK_MODEL);
        }
      }

      const rawText = response.text ?? '';
      if (!rawText.trim()) {
        res.status(502).json({
          error: 'The AI returned an empty response. Please try asking again.',
        });
        return;
      }

      const structured = parseStructuredAssistantJson(rawText);
      res.json(structured);
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 500;
      const errMsg = err instanceof Error ? err.message : String(err);

      if (status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(errMsg)) {
        res.status(403).json({
          error:
            'AI credentials could not be verified. Please check your API key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMsg)) {
        res.status(429).json({
          error: 'AI quota limit reached briefly. Please wait a moment and try again.',
        });
        return;
      }

      if (isTransientUnavailable(err)) {
        res.status(503).json({
          error: 'Mini Lysorng AI is experiencing temporary high demand. Please retry in a moment.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to reach the AI assistant right now. Please try again in a moment.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
