import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  CREDIT_COSTS,
  CREDIT_PACKS,
  PLANS,
  TELEGRAM_BOT_HANDLE,
  formatStoryAsScript,
  getCreditCost,
} from './src/shared/domain.js';

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.use(express.json({ limit: '2mb' }));

// Shared server-side Gemini clients (never exposed to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const mediaBetaAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 300_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

/**
 * @param {string | undefined} provided
 * @param {string | undefined} expected
 * @returns {boolean}
 */
function timingSafeMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * @param {'en' | 'ti' | 'am'} lang
 * @returns {string}
 */
function languageInstruction(lang) {
  switch (lang) {
    case 'ti':
      return 'Write ALL titles, loglines, character descriptions, scene headings, action lines, and dialogue in natural, fluent Tigrinya (ትግርኛ) using Ge’ez script. Keep camera directions concise in Tigrinya.';
    case 'am':
      return 'Write ALL titles, loglines, character descriptions, scene headings, action lines, and dialogue in natural, fluent Amharic (አማርኛ) using Ge’ez script. Keep camera directions concise in Amharic.';
    case 'en':
    default:
      return 'Write all output in vivid, cinematic English.';
  }
}

/**
 * @param {'script' | 'action_scene' | 'movie' | 'series' | 'drama'} format
 * @returns {string}
 */
function formatInstruction(format) {
  switch (format) {
    case 'action_scene':
      return 'Craft a high-stakes, visually choreographed action scene with kinetic pacing, stunt beats, camera angles, sound cues, and crisp dialogue.';
    case 'movie':
      return 'Craft a cinematic feature film treatment and key opening act scenes (4–5 detailed scenes) with clear dramatic arcs and visual world-building.';
    case 'series':
      return 'Craft a prestige TV series pilot outline with show premise, ensemble cast, and 4 structured episode beat scenes with a compelling cliffhanger.';
    case 'drama':
      return 'Craft an emotionally rich, character-driven drama sequence (3–4 scenes) grounded in authentic dialogue, subtext, and atmospheric lighting.';
    case 'script':
    default:
      return 'Craft a polished, production-ready short screenplay (3–4 scenes) with clear scene headings, blocking, camera cues, and memorable dialogue.';
  }
}

/**
 * @param {unknown} error
 * @returns {{ status: number; message: string; needsPaidKey?: boolean }}
 */
function mapGeminiError(error) {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        'GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to run live AI generation.',
    };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'The server Gemini API key was rejected. Verify it in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('429')) {
    return {
      status: 429,
      needsPaidKey: true,
      message:
        'Rate limit or paid-tier requirement reached. Select a billing-enabled Gemini API key in Settings > Secrets to continue.',
    };
  }
  if (lower.includes('billing') || lower.includes('paid')) {
    return {
      status: 402,
      needsPaidKey: true,
      message:
        'This image or video model requires a billing-enabled Gemini API key in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: raw.slice(0, 300) || 'AI generation failed upstream. Please try again.',
  };
}

// Validation schemas
const StoryRequestSchema = z.object({
  prompt: z.string().trim().min(6).max(2000),
  format: z.enum(['script', 'action_scene', 'movie', 'series', 'drama']).default('script'),
  language: z.enum(['en', 'ti', 'am']).default('en'),
  genre: z.string().trim().max(80).optional(),
  tone: z.string().trim().max(80).optional(),
  sceneCount: z.number().int().min(2).max(6).optional(),
});

const ImageRequestSchema = z.object({
  prompt: z.string().trim().min(6).max(1600),
  aspectRatio: z.enum(['1:1', '16:9', '9:16', '4:3', '3:4']).default('16:9'),
  style: z.string().trim().max(80).optional(),
  language: z.enum(['en', 'ti', 'am']).default('en'),
});

const VideoRequestSchema = z.object({
  prompt: z.string().trim().min(6).max(1600),
  aspectRatio: z.enum(['16:9', '9:16']).default('16:9'),
  duration: z.enum(['5s', '10s', '15s']).default('10s'),
  resolution: z.enum(['360p', '720p', '1080p', '4k']).default('720p'),
});

const CheckoutRequestSchema = z.object({
  itemType: z.enum(['plan', 'credit_pack']),
  itemId: z.string().trim().min(1).max(64),
  billingCycle: z.enum(['monthly', 'annual']).optional(),
  provider: z.enum(['stripe', 'chapa', 'telebirr', 'cbe_birr']),
});

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function requireSharedServiceKey(req, res, next) {
  const configured = process.env.SHARED_SERVICE_API_KEY;
  if (!configured) {
    res.status(503).json({
      error: 'SHARED_SERVICE_API_KEY is not configured yet on the server.',
    });
    return;
  }
  const provided = req.header('x-service-api-key');
  if (!timingSafeMatch(provided, configured)) {
    res.status(401).json({ error: 'Unauthorized shared service request.' });
    return;
  }
  next();
}

// -----------------------------------------------------------------
// Public Catalog & Health Routes
// -----------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'jhony-ai-world-api',
    botHandle: TELEGRAM_BOT_HANDLE,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
});

app.get('/api/v1/plans', (_req, res) => {
  res.json({
    plans: PLANS,
    creditPacks: CREDIT_PACKS,
    creditCosts: CREDIT_COSTS,
    botHandle: TELEGRAM_BOT_HANDLE,
  });
});

// -----------------------------------------------------------------
// AI Story, Script, Action Scene, Movie, Series & Drama Generation
// (Shared between Website and @JhonyAIWorldBot)
// -----------------------------------------------------------------
/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function handleStoryGeneration(req, res) {
  const parsed = StoryRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid story generation request.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { prompt, format, language, genre, tone, sceneCount } = parsed.data;
  if (!process.env.GEMINI_API_KEY) {
    const mapped = mapGeminiError(new Error('missing key'));
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: [
        'You are the lead showrunner and screenwriter at JHONY AI WORLD, a premier East African and global cinema studio.',
        languageInstruction(language),
        formatInstruction(format),
        `Include ${sceneCount ?? 3} richly written scenes with authentic cultural texture, visual camera directions, and playable dialogue.`,
      ].join(' '),
      input: [
        `Format: ${format}`,
        genre ? `Genre: ${genre}` : '',
        tone ? `Tone: ${tone}` : '',
        `Creative Prompt: ${prompt}`,
      ]
        .filter(Boolean)
        .join('\n'),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            logline: { type: 'string' },
            genre: { type: 'string' },
            tone: { type: 'string' },
            estimatedRuntime: { type: 'string' },
            characters: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  role: { type: 'string' },
                  description: { type: 'string' },
                },
                required: ['name', 'role', 'description'],
              },
            },
            scenes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  sceneNumber: { type: 'integer' },
                  heading: { type: 'string' },
                  cameraDirection: { type: 'string' },
                  action: { type: 'string' },
                  dialogue: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        character: { type: 'string' },
                        line: { type: 'string' },
                      },
                      required: ['character', 'line'],
                    },
                  },
                },
                required: ['sceneNumber', 'heading', 'cameraDirection', 'action', 'dialogue'],
              },
            },
          },
          required: ['title', 'logline', 'genre', 'tone', 'estimatedRuntime', 'characters', 'scenes'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'No screenplay output was returned by the model.' });
      return;
    }

    const parsedOutput = JSON.parse(rawText);
    const story = {
      ...parsedOutput,
      formattedScript: '',
    };
    story.formattedScript = formatStoryAsScript(story);

    res.json({
      story,
      creditsUsed: CREDIT_COSTS[format],
      model: 'gemini-helium',
      language,
      format,
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({
      error: mapped.message,
      needsPaidKey: mapped.needsPaidKey ?? false,
    });
  }
}

app.post('/api/v1/ai/generate-story', handleStoryGeneration);
app.post('/api/v1/shared/generate-story', requireSharedServiceKey, handleStoryGeneration);

// -----------------------------------------------------------------
// AI Image Generation (gemini-3.1-flash-lite-image)
// -----------------------------------------------------------------
/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function handleImageGeneration(req, res) {
  const parsed = ImageRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid image generation request.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { prompt, aspectRatio, style } = parsed.data;
  if (!process.env.GEMINI_API_KEY) {
    const mapped = mapGeminiError(new Error('missing key'));
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  const styledPrompt = style
    ? `${prompt}. Visual style: ${style}, cinematic framing, photorealistic lighting, no text watermark.`
    : `${prompt}. Cinematic 35mm film aesthetic, balanced contrast, no text watermark.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input: styledPrompt,
      response_format: {
        type: 'image',
        aspect_ratio: aspectRatio,
      },
      store: false,
    });

    const image = interaction.output_image;
    if (!image?.data) {
      res.status(502).json({ error: 'No image data was returned by the model.' });
      return;
    }

    const mimeType = image.mime_type || 'image/png';
    res.json({
      imageUrl: `data:${mimeType};base64,${image.data}`,
      mimeType,
      aspectRatio,
      creditsUsed: CREDIT_COSTS.image,
      model: 'gemini-3.1-flash-lite-image',
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({
      error: mapped.message,
      needsPaidKey: mapped.needsPaidKey ?? false,
    });
  }
}

app.post('/api/v1/ai/generate-image', handleImageGeneration);
app.post('/api/v1/shared/generate-image', requireSharedServiceKey, handleImageGeneration);

// -----------------------------------------------------------------
// AI Video Generation (gemini-omni-1.2-flash on v1beta)
// -----------------------------------------------------------------
app.post('/api/v1/ai/generate-video', async (req, res) => {
  const parsed = VideoRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid video generation request.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { prompt, aspectRatio, duration, resolution } = parsed.data;
  if (!process.env.GEMINI_API_KEY) {
    const mapped = mapGeminiError(new Error('missing key'));
    res.status(mapped.status).json({ error: mapped.message });
    return;
  }

  try {
    const interaction = await mediaBetaAi.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: prompt,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: aspectRatio,
          duration,
          resolution,
        },
      },
      { timeout: 300_000 }
    );

    const videoPart = interaction.output_video;
    let base64Video = null;
    const mimeType = videoPart?.mime_type || 'video/mp4';

    if (videoPart?.data) {
      base64Video = videoPart.data;
    } else if (videoPart?.uri) {
      const parsedUri = new URL(videoPart.uri);
      if (
        parsedUri.protocol !== 'https:' ||
        parsedUri.hostname !== 'generativelanguage.googleapis.com'
      ) {
        res.status(502).json({ error: 'Unexpected upstream video output host.' });
        return;
      }
      const upstream = await fetch(parsedUri, {
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' },
      });
      if (!upstream.ok) {
        res.status(502).json({ error: `Video download failed: HTTP ${upstream.status}` });
        return;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      base64Video = buf.toString('base64');
    }

    if (!base64Video) {
      res.status(502).json({ error: 'No video output returned by the model.' });
      return;
    }

    const durationSeconds = Number.parseInt(duration, 10) || 10;
    res.json({
      videoUrl: `data:${mimeType};base64,${base64Video}`,
      mimeType,
      aspectRatio,
      duration,
      resolution,
      creditsUsed: getCreditCost('video', { durationSeconds, resolution }),
      model: 'gemini-omni-1.2-flash',
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({
      error: mapped.message,
      needsPaidKey: mapped.needsPaidKey ?? false,
    });
  }
});

// -----------------------------------------------------------------
// Payment Integration Structure (Stripe / Chapa / Telebirr / CBE Birr)
// -----------------------------------------------------------------
app.post('/api/v1/payments/checkout', (req, res) => {
  const parsed = CheckoutRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid checkout request.' });
    return;
  }

  const { itemType, itemId, billingCycle, provider } = parsed.data;
  const providerKeyMap = {
    stripe: process.env.STRIPE_SECRET_KEY,
    chapa: process.env.CHAPA_SECRET_KEY,
    telebirr: process.env.TELEBIRR_APP_KEY,
    cbe_birr: process.env.TELEBIRR_APP_KEY,
  };

  let amountUsd = 0;
  let creditsGranted = 0;
  let label = '';

  if (itemType === 'plan') {
    const plan = PLANS.find((p) => p.id === itemId);
    if (!plan) {
      res.status(404).json({ error: 'Subscription plan not found.' });
      return;
    }
    amountUsd = billingCycle === 'annual' ? plan.annualPriceUsd * 12 : plan.monthlyPriceUsd;
    creditsGranted = plan.creditsPerMonth;
    label = `${plan.name} Plan (${billingCycle ?? 'monthly'})`;
  } else {
    const pack = CREDIT_PACKS.find((p) => p.id === itemId);
    if (!pack) {
      res.status(404).json({ error: 'Credit pack not found.' });
      return;
    }
    amountUsd = pack.priceUsd;
    creditsGranted = pack.credits + pack.bonusCredits;
    label = `${pack.label} (${creditsGranted} credits)`;
  }

  const isLiveConfigured = Boolean(providerKeyMap[provider]);
  res.status(isLiveConfigured ? 200 : 202).json({
    sessionId: `chk_${crypto.randomBytes(8).toString('hex')}`,
    provider,
    itemType,
    itemId,
    label,
    amountUsd,
    creditsGranted,
    mode: isLiveConfigured ? 'live_ready' : 'integration_pending',
    message: isLiveConfigured
      ? `Checkout session prepared for ${provider}.`
      : `Payment structure ready for ${provider.toUpperCase()}. Configure server keys in Settings > Secrets to accept live payments.`,
  });
});

app.post('/api/v1/payments/webhook', (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || process.env.CHAPA_WEBHOOK_SECRET;
  const sig = req.header('x-webhook-secret') || req.header('chapa-signature');
  if (!secret || !timingSafeMatch(sig, secret)) {
    res.status(401).json({ error: 'Invalid or unconfigured webhook signature.' });
    return;
  }
  res.json({ received: true, status: 'verified' });
});

// -----------------------------------------------------------------
// Telegram Bot Shared Webhook (@JhonyAIWorldBot)
// -----------------------------------------------------------------
app.post('/api/v1/telegram/webhook', (req, res) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const tokenHeader = req.header('x-telegram-bot-api-secret-token');
  if (!secret || !timingSafeMatch(tokenHeader, secret)) {
    res.status(401).json({ error: 'Unauthorized Telegram webhook call.' });
    return;
  }

  const text = typeof req.body?.message?.text === 'string' ? req.body.message.text.trim() : '';
  const command = text.split(/\s+/)[0]?.toLowerCase() || '';

  /** @type {Record<string, string>} */
  const supportedCommands = {
    '/start': 'Welcome to @JhonyAIWorldBot. Send /link <code> to connect your JHONY AI WORLD web account.',
    '/link': 'Use /link YOURCODE generated inside the Telegram section of the web studio.',
    '/credits': 'Credits sync directly with your JHONY AI WORLD account.',
    '/image': 'Send /image <prompt> to create cinematic stills saved to your shared Library.',
    '/script': 'Send /script <ti|am|en> <prompt> to generate scripts in Tigrinya, Amharic, or English.',
    '/library': 'View and download all web & Telegram creations inside your shared Library.',
  };

  res.json({
    ok: true,
    bot: TELEGRAM_BOT_HANDLE,
    command: command || 'message',
    reply: supportedCommands[command] ?? supportedCommands['/start'],
  });
}

);

// -----------------------------------------------------------------
// Vite Middleware (Dev) or Static Assets (Production)
// -----------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (_req, res) => {
      res.sendFile('index.html', { root: 'dist' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JHONY AI WORLD running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
