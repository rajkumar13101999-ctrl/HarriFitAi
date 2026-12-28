import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

// Shared Gemini client initialized strictly server-side per @google/genai guidelines
function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface UserFitnessContext {
  weightKg?: number;
  goalLabel?: string;
  proteinTarget?: number;
  proteinConsumed?: number;
  waterLiters?: number;
  dietMode?: string;
  workoutsDone?: number;
  workoutsTotal?: number;
}

app.post('/api/harry/chat', async (req, res) => {
  try {
    const { message, history, context } = req.body as {
      message?: string;
      history?: ChatMessage[];
      context?: UserFitnessContext;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a message for Harry.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check your key in Settings > Secrets to chat with Harry.',
      });
      return;
    }

    const safeContext = context ?? {};
    const systemInstruction = [
      'You are Harry, the personal AI Fitness Coach inside HARRYFIT AI.',
      'Give concise, practical, encouraging fitness, adaptive workout, recovery, and protein nutrition advice.',
      'Keep responses crisp and easy to scan in a compact chat drawer: short intro sentence followed by concise bullet points (•) with times/sets/reps or grams.',
      'Never prescribe medical diagnoses; if someone feels unwell or dizzy, recommend moderate RPE (5-6/10), hydration, and stopping if symptoms worsen.',
      'Current user metrics:',
      `- Weight: ${safeContext.weightKg ?? 70} kg`,
      `- Goal: ${safeContext.goalLabel ?? 'Muscle Gain'}`,
      `- Daily protein target: ${safeContext.proteinTarget ?? 140} g`,
      `- Protein consumed today: ${safeContext.proteinConsumed ?? 85} g`,
      `- Water logged today: ${safeContext.waterLiters ?? 2.4} L`,
      `- Diet preference: ${safeContext.dietMode === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}`,
      `- Workout progress today: ${safeContext.workoutsDone ?? 3}/${safeContext.workoutsTotal ?? 4} exercises`,
    ].join('\n');

    const recentHistory = Array.isArray(history) ? history.slice(-10) : [];
    const inputSteps =
      recentHistory.length > 0
        ? [
            ...recentHistory.map((m) =>
              m.role === 'user'
                ? {
                    type: 'user_input' as const,
                    content: [{ type: 'text' as const, text: String(m.text).slice(0, 1500) }],
                  }
                : {
                    type: 'model_output' as const,
                    content: [{ type: 'text' as const, text: String(m.text).slice(0, 2000) }],
                  }
            ),
            {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: message.trim().slice(0, 1500) }],
            },
          ]
        : message.trim().slice(0, 1500);

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputSteps,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Harry returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach Harry right now.';
    const lower = message.toLowerCase();
    if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')) {
      res.status(403).json({
        error: 'Please verify your Gemini API key in Settings > Secrets and try again.',
      });
      return;
    }
    if (lower.includes('resource_exhausted') || lower.includes('429')) {
      res.status(429).json({
        error: 'Rate limit reached. Please wait a moment and try again.',
      });
      return;
    }
    console.error('[Harry AI Error]', err);
    res.status(500).json({ error: message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distSrcAssets = path.resolve(distDir, 'src/assets');
    if (fs.existsSync(distSrcAssets)) {
      app.use('/src/assets', express.static(distSrcAssets));
    }
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HARRYFIT AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
