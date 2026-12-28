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

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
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
  fullName?: string;
  age?: number;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  goalLabel?: string;
  experience?: string;
  workoutPref?: string;
  equipment?: string;
  dietMode?: string;
  activity?: string;
  allergies?: string;
  proteinTarget?: number;
  proteinConsumed?: number;
  calorieTarget?: number;
  caloriesConsumed?: number;
  waterLiters?: number;
  workoutsDone?: number;
}

function formatProfileContext(ctx: UserFitnessContext = {}): string {
  return [
    `Name: ${ctx.fullName || 'Member'}`,
    `Age: ${ctx.age ?? 'not set'}`,
    `Height: ${ctx.heightCm ? `${ctx.heightCm} cm` : 'not set'}`,
    `Current weight: ${ctx.weightKg ? `${ctx.weightKg} kg` : 'not set'}`,
    `Target weight: ${ctx.targetWeightKg ? `${ctx.targetWeightKg} kg` : 'not set'}`,
    `Goal: ${ctx.goalLabel || 'General Fitness'}`,
    `Experience: ${ctx.experience || 'beginner'}`,
    `Workout preference: ${ctx.workoutPref || 'gym'}`,
    `Available equipment: ${ctx.equipment || 'Standard gym equipment'}`,
    `Dietary preference: ${ctx.dietMode || 'nonveg'}`,
    `Activity level: ${ctx.activity || 'moderate'}`,
    `Allergies & restrictions: ${ctx.allergies?.trim() ? ctx.allergies.trim() : 'None reported'}`,
    `Daily protein target: ${ctx.proteinTarget ?? 'not set'} g`,
    `Protein consumed today: ${ctx.proteinConsumed ?? 0} g`,
    `Daily calorie target: ${ctx.calorieTarget ?? 'not set'} kcal`,
    `Calories consumed today: ${ctx.caloriesConsumed ?? 0} kcal`,
    `Water today: ${ctx.waterLiters ?? 0} L`,
    `Workouts completed logged: ${ctx.workoutsDone ?? 0}`,
  ].join('\n');
}

function handleGeminiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unable to reach Gemini AI right now.';
  const lower = message.toLowerCase();
  if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')) {
    res.status(403).json({
      error: 'Please verify your Gemini API key in Settings > Secrets and try again.',
    });
    return;
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    res.status(429).json({
      error: 'AI rate limit reached. Please wait a moment and try again.',
    });
    return;
  }
  console.error('[Harry AI Error]', err);
  res.status(500).json({ error: message });
}

// 1. Conversational AI Fitness Coach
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
          'GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets to chat with Harry.',
      });
      return;
    }

    const systemInstruction = [
      'You are Harry, the personal AI Fitness Coach inside HARRYFIT AI ("Your Personal AI Fitness Coach").',
      'Provide encouraging, evidence-based, structured general fitness, workout, recovery, and food-based nutrition guidance.',
      'SAFETY RULES (STRICT):',
      '- Do NOT provide medical diagnosis, prescribe treatment, or make unsafe health claims.',
      '- Do NOT prescribe supplements or dosages as medical advice; prioritize whole foods.',
      '- ALWAYS strictly respect the user’s dietary preference and food allergies/restrictions listed below.',
      '- If someone mentions feeling dizzy, chest pain, severe illness, or injury, advise stopping immediately, hydrating, resting, and consulting a healthcare professional.',
      'Keep replies crisp, scannable, and practical with clear headings or bullet points (•).',
      '',
      'USER PROFILE CONTEXT:',
      formatProfileContext(context),
    ].join('\n');

    const recentHistory = Array.isArray(history) ? history.slice(-12) : [];
    const inputSteps =
      recentHistory.length > 0
        ? [
            ...recentHistory.map((m) =>
              m.role === 'user'
                ? {
                    type: 'user_input' as const,
                    content: [{ type: 'text' as const, text: String(m.text).slice(0, 2000) }],
                  }
                : {
                    type: 'model_output' as const,
                    content: [{ type: 'text' as const, text: String(m.text).slice(0, 3000) }],
                  }
            ),
            {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: message.trim().slice(0, 2000) }],
            },
          ]
        : message.trim().slice(0, 2000);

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
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// 2. Structured Weekly Workout Plan Generator
app.post('/api/harry/workout-plan', async (req, res) => {
  try {
    const { context, daysPerWeek, sessionDurationMin, focusNotes } = req.body as {
      context?: UserFitnessContext;
      daysPerWeek?: number;
      sessionDurationMin?: number;
      focusNotes?: string;
    };
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const safeDays = Math.max(3, Math.min(6, Math.round(Number(daysPerWeek) || 4)));
    const safeMinutes = Math.max(20, Math.min(90, Math.round(Number(sessionDurationMin) || 45)));
    const safeFocus =
      typeof focusNotes === 'string' && focusNotes.trim()
        ? focusNotes.trim().slice(0, 300)
        : 'None specified';

    const prompt = [
      'Generate a safe, balanced, personalized 7-day weekly workout plan (Monday through Sunday).',
      `Training days per week: ${safeDays} active training days and ${7 - safeDays} recovery/rest days.`,
      `Target workout session duration: ~${safeMinutes} minutes per training day.`,
      `Additional focus/preferences from user: ${safeFocus}`,
      '',
      'USER FITNESS PROFILE:',
      formatProfileContext(context),
    ].join('\n');

    const systemInstruction = [
      'You are Harry, an expert certified fitness coach designing structured weekly training splits.',
      'Return ALL 7 days ordered Monday through Sunday.',
      'Strictly match the user’s goal, experience level, workout preference (Home/Gym/Both), and available equipment.',
      'On training days include 4–6 effective exercises with realistic sets, reps, restSec, and a short practical form tip.',
      'On rest days set isRestDay: true, durationMin: 15–25 (or 0), and include 1–2 optional light mobility/walk activities in exercises (e.g., 20-min walk, gentle stretching).',
      'Include brief warmup and cooldown guidance for every day.',
      'SAFETY: General fitness guidance only. Never provide medical diagnosis, prescribe supplements, or recommend unsafe loads.',
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            planName: { type: 'string' },
            summary: { type: 'string' },
            weeklySplitType: { type: 'string' },
            coachNote: { type: 'string' },
            days: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day: { type: 'string' },
                  focus: { type: 'string' },
                  isRestDay: { type: 'boolean' },
                  durationMin: { type: 'number' },
                  warmup: { type: 'string' },
                  exercises: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        sets: { type: 'string' },
                        reps: { type: 'string' },
                        restSec: { type: 'number' },
                        tip: { type: 'string' },
                      },
                      required: ['name', 'sets', 'reps', 'restSec'],
                    },
                  },
                  cooldown: { type: 'string' },
                },
                required: ['day', 'focus', 'isRestDay', 'durationMin', 'exercises'],
              },
            },
          },
          required: ['planName', 'summary', 'weeklySplitType', 'coachNote', 'days'],
        },
      },
    });

    const rawText = (interaction.output_text || '').trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned) as {
      planName?: string;
      summary?: string;
      weeklySplitType?: string;
      coachNote?: string;
      days?: unknown[];
    };

    if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
      res.status(502).json({ error: 'Gemini returned an incomplete workout plan. Please try again.' });
      return;
    }

    res.json({
      planName: parsed.planName || 'Personalized Weekly Plan',
      summary: parsed.summary || 'Tailored 7-day plan based on your fitness profile and goals.',
      weeklySplitType: parsed.weeklySplitType || 'Balanced Split',
      coachNote:
        parsed.coachNote ||
        'Focus on controlled form and gradual progression. Stop if you feel sharp pain or dizziness.',
      daysPerWeek: safeDays,
      sessionDurationMin: safeMinutes,
      days: parsed.days,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// 3. Structured Daily Meal Plan Generator
app.post('/api/harry/meal-plan', async (req, res) => {
  try {
    const { context } = req.body as { context?: UserFitnessContext };
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Generate a 1-day balanced whole-food meal plan (breakfast, lunch, snack, dinner) using Indian and international options tailored to this user:\n${formatProfileContext(context)}`,
      system_instruction:
        'Strictly honor dietary preference (veg/nonveg/vegan/eggetarian) and NEVER include any ingredient matching the user’s listed allergies/restrictions. Prioritize whole foods. Provide realistic macro estimates.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            note: { type: 'string' },
            meals: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  mealType: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
                  name: { type: 'string' },
                  calories: { type: 'number' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fat: { type: 'number' },
                  isVeg: { type: 'boolean' },
                },
                required: ['mealType', 'name', 'calories', 'protein', 'carbs', 'fat', 'isVeg'],
              },
            },
          },
          required: ['note', 'meals'],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim() || '{}';
    res.json(JSON.parse(jsonStr));
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// 4. Configurable Payment Order Endpoint (never stores card details; transparent sandbox mode)
app.post('/api/payments/create-order', async (req, res) => {
  try {
    const { items, paymentMethod } = req.body as {
      items?: { productId?: string; name?: string; priceInr?: number; qty?: number }[];
      paymentMethod?: string;
    };

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const validMethods = ['UPI', 'Card', 'Net Banking'];
    if (!paymentMethod || !validMethods.includes(paymentMethod)) {
      res.status(400).json({ error: 'Invalid payment method selected.' });
      return;
    }

    let totalInr = 0;
    let itemsCount = 0;
    for (const item of items) {
      const price = Number(item.priceInr);
      const qty = Number(item.qty);
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(qty) || qty < 1 || qty > 20) {
        res.status(400).json({ error: 'Invalid cart item price or quantity.' });
        return;
      }
      totalInr += Math.round(price) * Math.round(qty);
      itemsCount += Math.round(qty);
    }

    const orderNumber = `HF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const razorpayConfigured = Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    );

    if (!razorpayConfigured) {
      res.json({
        configured: false,
        paymentMode: 'sandbox',
        status: 'recorded_sandbox',
        orderNumber,
        totalInr,
        itemsCount,
        message:
          'RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not configured yet. Order recorded in sandbox mode with no real charge.',
      });
      return;
    }

    // Real Razorpay order creation structure when live keys are provided via Settings > Secrets
    const authToken = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: totalInr * 100,
        currency: 'INR',
        receipt: orderNumber,
      }),
    });

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      res.status(502).json({ error: `Payment provider error: ${errText}` });
      return;
    }

    const rzpData = (await rzpRes.json()) as { id: string };
    res.json({
      configured: true,
      paymentMode: 'live',
      status: 'pending',
      orderNumber,
      providerOrderId: rzpData.id,
      totalInr,
      itemsCount,
    });
  } catch (err) {
    console.error('[Payment Order Error]', err);
    res.status(500).json({ error: 'Unable to initialize checkout order.' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    paymentsConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  });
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
