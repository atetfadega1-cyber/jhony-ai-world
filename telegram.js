import crypto from 'node:crypto';
import { z } from 'zod';
import { TELEGRAM_BOT_HANDLE } from './domain.js';

export const TELEGRAM_API_BASE = 'https://api.telegram.org';
export const DEFAULT_TELEGRAM_TIMEOUT_MS = 8000;

const TelegramUserSchema = z
  .object({
    id: z.number().int().optional(),
    is_bot: z.boolean().optional(),
    first_name: z.string().optional(),
    username: z.string().optional(),
    language_code: z.string().optional(),
  })
  .passthrough();

const TelegramChatSchema = z
  .object({
    id: z.union([z.number().int(), z.string()]),
    type: z.string().optional(),
    username: z.string().optional(),
  })
  .passthrough();

const TelegramMessageSchema = z
  .object({
    message_id: z.number().int().optional(),
    from: TelegramUserSchema.optional(),
    chat: TelegramChatSchema,
    text: z.string().optional(),
  })
  .passthrough();

const TelegramCallbackQuerySchema = z
  .object({
    id: z.string().min(1),
    from: TelegramUserSchema.optional(),
    data: z.string().optional(),
    message: TelegramMessageSchema.optional(),
  })
  .passthrough();

export const TelegramUpdateSchema = z
  .object({
    update_id: z.number().int(),
    message: TelegramMessageSchema.optional(),
    edited_message: TelegramMessageSchema.optional(),
    callback_query: TelegramCallbackQuerySchema.optional(),
  })
  .passthrough();

/**
 * Validates and normalizes an external HTTP/HTTPS website URL for inline buttons.
 * @param {string | undefined | null} rawUrl
 * @returns {string | null}
 */
export function normalizeSafeAppUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const candidate =
    /^https?:\/\//i.test(trimmed) || trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!parsed.hostname) return null;
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

/**
 * Resolves the public JHONY AI WORLD URL from standard or Railway environment variables.
 * @param {Record<string, string | undefined>} env
 * @returns {string | null}
 */
export function resolveAppUrl(env) {
  const candidates = [env?.APP_URL, env?.PUBLIC_APP_URL, env?.RAILWAY_PUBLIC_DOMAIN];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const lower = candidate.trim().toLowerCase();
    if (lower === 'my_app_url' || lower === 'your_app_url') continue;
    const normalized = normalizeSafeAppUrl(candidate);
    if (normalized) return normalized;
  }
  return null;
}

/**
 * Maps Telegram user language_code to supported JHONY AI WORLD languages.
 * @param {string | undefined} code
 * @returns {'en' | 'ti' | 'am'}
 */
export function detectTelegramLanguage(code) {
  if (!code || typeof code !== 'string') return 'en';
  const normalized = code.toLowerCase();
  if (normalized.startsWith('ti')) return 'ti';
  if (normalized.startsWith('am')) return 'am';
  return 'en';
}

/**
 * Validates a Telegram linking code matching Firestore blueprint rules (^[A-Z0-9]{6,12}$).
 * @param {string | undefined} raw
 * @returns {string | null}
 */
export function extractLinkCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,12}$/.test(code)) return null;
  return code;
}

/**
 * Parses a raw Telegram message text or bot command (including @botname suffixes).
 * @param {string | undefined} rawText
 * @returns {{ command: string; argsText: string; tokens: string[]; linkCode: string | null; scriptLang: 'en' | 'ti' | 'am' | null; prompt: string }}
 */
export function parseTelegramCommand(rawText) {
  const text = typeof rawText === 'string' ? rawText.trim() : '';
  if (!text) {
    return { command: 'message', argsText: '', tokens: [], linkCode: null, scriptLang: null, prompt: '' };
  }

  const parts = text.split(/\s+/);
  const first = parts[0] || '';
  if (!first.startsWith('/')) {
    return {
      command: 'message',
      argsText: text,
      tokens: parts,
      linkCode: null,
      scriptLang: null,
      prompt: text,
    };
  }

  const cmdToken = first.split('@')[0].toLowerCase();
  const tokens = parts.slice(1);
  const argsText = tokens.join(' ').trim();

  if (cmdToken === '/start') {
    return {
      command: '/start',
      argsText,
      tokens,
      linkCode: extractLinkCode(tokens[0]),
      scriptLang: null,
      prompt: '',
    };
  }

  if (cmdToken === '/link') {
    return {
      command: '/link',
      argsText,
      tokens,
      linkCode: extractLinkCode(tokens[0]),
      scriptLang: null,
      prompt: '',
    };
  }

  if (cmdToken === '/script') {
    const maybeLang = (tokens[0] || '').toLowerCase();
    if (maybeLang === 'en' || maybeLang === 'ti' || maybeLang === 'am') {
      return {
        command: '/script',
        argsText,
        tokens,
        linkCode: null,
        scriptLang: maybeLang,
        prompt: tokens.slice(1).join(' ').trim(),
      };
    }
    return {
      command: '/script',
      argsText,
      tokens,
      linkCode: null,
      scriptLang: null,
      prompt: argsText,
    };
  }

  if (cmdToken === '/image') {
    return {
      command: '/image',
      argsText,
      tokens,
      linkCode: null,
      scriptLang: null,
      prompt: argsText,
    };
  }

  if (cmdToken === '/lang') {
    const target = (tokens[0] || '').toLowerCase();
    const scriptLang = target === 'en' || target === 'ti' || target === 'am' ? target : null;
    return {
      command: '/lang',
      argsText,
      tokens,
      linkCode: null,
      scriptLang,
      prompt: '',
    };
  }

  if (cmdToken === '/credits' || cmdToken === '/library' || cmdToken === '/menu' || cmdToken === '/help') {
    return {
      command: cmdToken === '/help' ? '/menu' : cmdToken,
      argsText,
      tokens,
      linkCode: null,
      scriptLang: null,
      prompt: '',
    };
  }

  return {
    command: 'unknown',
    argsText,
    tokens,
    linkCode: null,
    scriptLang: null,
    prompt: text,
  };
}

const COPY = {
  en: {
    start: (handle) =>
      `Welcome to ${handle} — the Telegram companion for JHONY AI WORLD.\n\nUse the menu below to link your account, check credits, write scripts, generate cinematic images, or open your Library.`,
    startWithCode: (handle, code) =>
      `Welcome to ${handle}.\n\nReceived link code: ${code}\nFormat is valid. Live account-link syncing with Firebase requires server-side admin verification to be enabled. Meanwhile, open JHONY AI WORLD using the button below to manage your account.`,
    menu: 'JHONY AI WORLD Menu — Choose a command below:',
    linkHelp:
      'To connect your JHONY AI WORLD account:\n1. Open the website and go to Telegram Sync.\n2. Generate your 8-character linking code.\n3. Send /link YOURCODE here in chat.',
    linkInvalid:
      'That linking code format is not valid. Please send /link followed by your 6–12 character uppercase code (letters and numbers only).',
    linkValidPending: (code) =>
      `Link code ${code} verified for format.\nTo safely link Telegram directly to Firebase without exposing database permissions, server-side admin linking must be enabled on the backend. Your account, credits, and Library remain safe and unchanged.`,
    credits:
      'Credits & Subscription Plans:\nYour credits and plan balance are synced inside your JHONY AI WORLD web account.\n\nOpen the website below to view your exact balance, usage history, and plan options.',
    imageHelp:
      'AI Image Studio:\nSend /image <your cinematic prompt>\n\nExample:\n/image Rainy neon street in Asmara at night, 35mm film lighting',
    imageReceived: (prompt) =>
      `Image request received:\n"${prompt}"\n\nTo keep your credits protected, image generation runs directly inside your signed-in JHONY AI WORLD Studio until server-side account linking is enabled. Open the website below to generate and save to your Library.`,
    scriptHelp:
      'AI Script & Drama Studio:\nSend /script <ti|am|en> <your story idea>\n\nExample:\n/script ti ኣብ ኣስመራ ዝተመስረተ ሓጺር ድራማ\n/script am በአዲስ አበባ የሚካሄድ አጭር ድራማ\n/script en A tense rooftop chase drama at dusk',
    scriptReceived: (langLabel, prompt) =>
      `Script request received (${langLabel}):\n"${prompt}"\n\nTo keep your credits protected, screenplay generation runs inside your signed-in JHONY AI WORLD Studio until server-side account linking is enabled. Open the website below to generate and save it to your Library.`,
    library:
      'Personal Library:\nAll your scripts, action scenes, movies, series, dramas, images, and videos are stored securely in your JHONY AI WORLD Library.\n\nOpen the website below to browse, favorite, or download your creations.',
    langPrompt: 'Choose your preferred language / ቋንቋ ይምረጹ / ቋንቋ ምረጥ:',
    langUpdated: 'Language updated to English.',
    unknown: 'Send /start or /menu to see available JHONY AI WORLD commands.',
    openWebsite: 'Open JHONY AI WORLD',
    btnLink: 'Link Account',
    btnCredits: 'Credits',
    btnImage: 'AI Image',
    btnScript: 'AI Script',
    btnLibrary: 'Library',
    btnMenu: 'Menu',
  },
  ti: {
    start: (handle) =>
      `እንቋዕ ብደሓን መጻእኩም ናብ ${handle} — ናይ JHONY AI WORLD ቴሌግራም መተሓጋገዚ።\n\nኣካውንትኩም ንምርኻብ፣ ክሬዲት ንምርኣይ፣ ስክሪፕትን ስእልን ንምፍጣር ወይ ቤተ-መጻሕፍቲ ንምኽፋት ነቲ ኣብ ታሕቲ ዘሎ መምረጺ ተጠቐሙ።`,
    startWithCode: (handle, code) =>
      `እንቋዕ ብደሓን መጻእኩም ናብ ${handle}።\n\nዝተቐበልናዮ ናይ ምርኻብ ኮድ: ${code}\nቅርጺ እቲ ኮድ ትኽክል እዩ። ምስ Firebase ብቐጥታ ንምርኻብ ሰርቨር-ጎድኒ ኣድሚን ምርግጋጽ የድሊ። ንግዚኡ ብታሕቲ ዘሎ መጠወቒ ናብ መርበብ ሓበሬታ JHONY AI WORLD ክፈቱ።`,
    menu: 'መምረጺ JHONY AI WORLD — ዝደለኹምዎ ትእዛዝ ይምረጹ:',
    linkHelp:
      'ኣካውንት JHONY AI WORLD ንምርኻብ:\n1. መርበብ ሓበሬታ ክፈቱ እሞ ናብ ክፍሊ Telegram Sync ኪዱ።\n2. 8 ፊደላትን ቁጽርን ዘለዎ ኮድ ፍጠሩ።\n3. ኣብዚ /link YOURCODE ልኣኹ።',
    linkInvalid:
      'ቅርጺ ኮድ ምርኻብ ትኽክል ኣይኮነን። ብኽብረትኩም /link ድሕሪኡ 6–12 ዓበይቲ ፊደላትን ቁጽርን ጥራይ ልኣኹ።',
    linkValidPending: (code) =>
      `ኮድ ${code} ብቅርጺ ተረጋጊጹ ኣሎ።\nምስ Firebase ብውሑስ መገዲ ንምርኻብ ሰርቨር-ጎድኒ ኣድሚን መራኸቢ ክኽፈት ኣለዎ። ኣካውንትኩም፣ ክሬዲትኩምን ቤተ-መጻሕፍትኹምን ብውሕስነት ከይተቐየሩ ይጸንሑ።`,
    credits:
      'ክሬዲትን ፕላናትን:\nክሬዲትኩምን ፕላንኩምን ኣብ ናይ መርበብ ሓበሬታ JHONY AI WORLD ኣካውንትኩም ይመሓደሩ።\n\nብታሕቲ ዘሎ መጠወቒ ብምጥዋቕ ዝርዝር ክሬዲትኩም ርኣዩ።',
    imageHelp:
      'AI ስቱድዮ ስእሊ:\n/image <መግለጺ ስእሊ> ልኣኹ\n\nምሳሌ:\n/image Rainy neon street in Asmara at night, 35mm film lighting',
    imageReceived: (prompt) =>
      `ሕቶ ስእሊ ተቐቢልናዮ ኣለና:\n"${prompt}"\n\nክሬዲትኩም ንምሕላው፣ ስእሊ ምፍጣር ኣብ ዝተኸፍተ JHONY AI WORLD Studio ይካየድ። ብታሕቲ ዘሎ መጠወቒ ብምጥዋቕ ስእልኹም ፍጠሩ እሞ ኣብ ቤተ-መጻሕፍቲ ዓቅቡ።`,
    scriptHelp:
      'AI ስቱድዮ ስክሪፕትን ድራማን:\n/script <ti|am|en> <ሓሳብ ዛንታ> ልኣኹ\n\nምሳሌ:\n/script ti ኣብ ኣስመራ ዝተመስረተ ሓጺር ድራማ',
    scriptReceived: (langLabel, prompt) =>
      `ሕቶ ስክሪፕት ተቐቢልናዮ ኣለና (${langLabel}):\n"${prompt}"\n\nክሬዲትኩም ንምሕላው፣ ስክሪፕት ምፍጣር ኣብ ዝተኸፍተ JHONY AI WORLD Studio ይካየድ። ብታሕቲ ዘሎ መጠወቒ ብምጥዋቕ ፍጠሩ።`,
    library:
      'ውልቃዊ ቤተ-መጻሕፍቲ:\nኩሉ ስክሪፕታትኩም፣ ድራማታትኩም፣ ስእልታትኩምን ቪድዮታትኩምን ኣብ ቤተ-መጻሕፍቲ JHONY AI WORLD ብውሕስነት ይዕቀብ።\n\nብታሕቲ ዘሎ መጠወቒ ብምጥዋቕ ክፈቱ።',
    langPrompt: 'ዝደለኹምዎ ቋንቋ ይምረጹ:',
    langUpdated: 'ቋንቋ ናብ ትግርኛ ተቐይሩ ኣሎ።',
    unknown: 'ዝርዝር ትእዛዛት ንምርኣይ /start ወይ /menu ልኣኹ።',
    openWebsite: 'JHONY AI WORLD ክፈት',
    btnLink: 'ኣካውንት ኣራኽብ',
    btnCredits: 'ክሬዲት',
    btnImage: 'AI ስእሊ',
    btnScript: 'AI ስክሪፕት',
    btnLibrary: 'ቤተ-መጻሕፍቲ',
    btnMenu: 'መምረጺ',
  },
  am: {
    start: (handle) =>
      `እንኳን ወደ ${handle} በደህና መጡ — የJHONY AI WORLD ቴሌግራም አጋዥ።\n\nመለያዎን ለማገናኘት፣ ክሬዲት ለማየት፣ ስክሪፕትና ምስል ለመፍጠር ወይም ቤተ-መጽሐፍትዎን ለመክፈት ከታች ያለውን ሜኑ ይጠቀሙ።`,
    startWithCode: (handle, code) =>
      `እንኳን ወደ ${handle} በደህና መጡ።\n\nየተቀበልነው የማገናኛ ኮድ: ${code}\nየኮዱ ቅርጸት ትክክል ነው። ከFirebase ጋር በቀጥታ ለማገናኘት የሰርቨር-ጎን አድሚን ማረጋገጫ ያስፈልጋል። ለጊዜው ከታች ባለው አዝራር JHONY AI WORLD ድህረ-ገጽን ይክፈቱ።`,
    menu: 'የJHONY AI WORLD ሜኑ — የሚፈልጉትን ትዕዛዝ ይምረጡ:',
    linkHelp:
      'የJHONY AI WORLD መለያዎን ለማገናኘት:\n1. ድህረ-ገጹን ይክፈቱና ወደ Telegram Sync ይሂዱ።\n2. ባለ 8 ፊደል/ቁጥር ኮድ ይፍጠሩ።\n3. እዚህ /link YOURCODE ይላኩ።',
    linkInvalid:
      'የማገናኛ ኮዱ ቅርጸት ትክክል አይደለም። እባክዎ /link እና ከ6–12 ትላልቅ ፊደላትና ቁጥሮች ብቻ ይላኩ።',
    linkValidPending: (code) =>
      `ኮድ ${code} በቅርጸት ተረጋግጧል።\nከFirebase ጋር በደህንነት ለማገናኘት የሰርቨር-ጎን አድሚን ማገናኛ መንቃት አለበት። መለያዎ፣ ክሬዲትዎና ቤተ-መጽሐፍትዎ ሳይቀየሩ በደህንነት ይቆያሉ።`,
    credits:
      'ክሬዲትና እቅዶች:\nየክሬዲትና የእቅድ ሂሳብዎ በJHONY AI WORLD የድህረ-ገጽ መለያዎ ውስጥ ይቀመጣል።\n\nከታች ያለውን አዝራር በመጫን ዝርዝር ሂሳብዎን ይመልከቱ።',
    imageHelp:
      'AI ምስል ስቱዲዮ:\n/image <የምስል መግለጫ> ይላኩ\n\nምሳሌ:\n/image Rainy neon street in Addis Ababa at night, 35mm film lighting',
    imageReceived: (prompt) =>
      `የምስል ጥያቄ ደርሶናል:\n"${prompt}"\n\nክሬዲትዎን ለመጠበቅ ምስል ማመንጨት በተከፈተ JHONY AI WORLD Studio ውስጥ ይከናወናል። ከታች ያለውን አዝራር በመጫን ይፍጠሩና በቤተ-መጽሐፍትዎ ያስቀምጡ።`,
    scriptHelp:
      'AI ስክሪፕትና ድራማ ስቱዲዮ:\n/script <ti|am|en> <የታሪክ ሀሳብ> ይላኩ\n\nምሳሌ:\n/script am በአዲስ አበባ የሚካሄድ አጭር ድራማ',
    scriptReceived: (langLabel, prompt) =>
      `የስክሪፕት ጥያቄ ደርሶናል (${langLabel}):\n"${prompt}"\n\nክሬዲትዎን ለመጠበቅ ስክሪፕት ማመንጨት በተከፈተ JHONY AI WORLD Studio ውስጥ ይከናወናል። ከታች ያለውን አዝራር በመጫን ይፍጠሩ።`,
    library:
      'የግል ቤተ-መጽሐፍት:\nሁሉም ስክሪፕቶችዎ፣ ድራማዎችዎ፣ ምስሎችዎና ቪዲዮዎችዎ በJHONY AI WORLD ቤተ-መጽሐፍት ውስጥ በደህንነት ይቀመጣሉ።\n\nከታች ያለውን አዝራር በመጫን ይክፈቱ።',
    langPrompt: 'ቋንቋዎን ይምረጡ:',
    langUpdated: 'ቋንቋ ወደ አማርኛ ተቀይሯል።',
    unknown: 'ትዕዛዞችን ለማየት /start ወይም /menu ይላኩ።',
    openWebsite: 'JHONY AI WORLD ክፈት',
    btnLink: 'መለያ አገናኝ',
    btnCredits: 'ክሬዲት',
    btnImage: 'AI ምስል',
    btnScript: 'AI ስክሪፕት',
    btnLibrary: 'ቤተ-መጽሐፍት',
    btnMenu: 'ሜኑ',
  },
};

/**
 * Returns localized Telegram copy bundle.
 * @param {'en' | 'ti' | 'am'} lang
 */
export function getTelegramCopy(lang) {
  return COPY[lang] || COPY.en;
}

/**
 * Formats language label for bot replies.
 * @param {'en' | 'ti' | 'am'} lang
 * @returns {string}
 */
function langDisplayName(lang) {
  if (lang === 'ti') return 'ትግርኛ (Tigrinya)';
  if (lang === 'am') return 'አማርኛ (Amharic)';
  return 'English';
}

/**
 * Builds an inline keyboard with quick commands, language switcher, and safe website URL button.
 * @param {'en' | 'ti' | 'am'} lang
 * @param {string | null | undefined} appUrl
 */
export function buildTelegramInlineKeyboard(lang, appUrl) {
  const copy = getTelegramCopy(lang);
  const safeUrl = normalizeSafeAppUrl(appUrl);
  /** @type {Array<Array<{ text: string; url?: string; callback_data?: string }>>} */
  const rows = [
    [
      { text: copy.btnLink, callback_data: 'cmd:/link' },
      { text: copy.btnCredits, callback_data: 'cmd:/credits' },
    ],
    [
      { text: copy.btnImage, callback_data: 'cmd:/image' },
      { text: copy.btnScript, callback_data: 'cmd:/script' },
      { text: copy.btnLibrary, callback_data: 'cmd:/library' },
    ],
    [
      { text: lang === 'en' ? '• English' : 'English', callback_data: 'lang:en' },
      { text: lang === 'ti' ? '• ትግርኛ' : 'ትግርኛ', callback_data: 'lang:ti' },
      { text: lang === 'am' ? '• አማርኛ' : 'አማርኛ', callback_data: 'lang:am' },
    ],
  ];

  if (safeUrl) {
    rows.unshift([{ text: copy.openWebsite, url: safeUrl }]);
  }

  return { inline_keyboard: rows };
}

/**
 * Computes the reply text, updated language, and inline keyboard for a parsed command.
 * @param {{ command: string; argsText: string; linkCode: string | null; scriptLang: 'en' | 'ti' | 'am' | null; prompt: string }} parsed
 * @param {{ lang: 'en' | 'ti' | 'am'; appUrl?: string | null; botHandle?: string }} ctx
 */
export function buildTelegramReply(parsed, ctx) {
  const botHandle = ctx.botHandle || TELEGRAM_BOT_HANDLE;
  let nextLang = ctx.lang || 'en';

  if (parsed.command === '/lang' && parsed.scriptLang) {
    nextLang = parsed.scriptLang;
    const copy = getTelegramCopy(nextLang);
    return {
      command: '/lang',
      nextLang,
      linkCode: null,
      text: copy.langUpdated,
      replyMarkup: buildTelegramInlineKeyboard(nextLang, ctx.appUrl),
    };
  }

  const copy = getTelegramCopy(nextLang);
  let text = copy.unknown;

  switch (parsed.command) {
    case '/start':
      text = parsed.linkCode
        ? copy.startWithCode(botHandle, parsed.linkCode)
        : copy.start(botHandle);
      break;
    case '/menu':
      text = copy.menu;
      break;
    case '/lang':
      text = copy.langPrompt;
      break;
    case '/link':
      if (!parsed.argsText) {
        text = copy.linkHelp;
      } else if (!parsed.linkCode) {
        text = copy.linkInvalid;
      } else {
        text = copy.linkValidPending(parsed.linkCode);
      }
      break;
    case '/credits':
      text = copy.credits;
      break;
    case '/image':
      text = parsed.prompt ? copy.imageReceived(parsed.prompt.slice(0, 400)) : copy.imageHelp;
      break;
    case '/script': {
      const targetLang = parsed.scriptLang || nextLang;
      text = parsed.prompt
        ? copy.scriptReceived(langDisplayName(targetLang), parsed.prompt.slice(0, 400))
        : copy.scriptHelp;
      break;
    }
    case '/library':
      text = copy.library;
      break;
    default:
      text = copy.unknown;
      break;
  }

  return {
    command: parsed.command || 'message',
    nextLang,
    linkCode: parsed.linkCode,
    text,
    replyMarkup: buildTelegramInlineKeyboard(nextLang, ctx.appUrl),
  };
}

/**
 * Bounded TTL deduplicator for Telegram update_id values.
 * @param {{ maxEntries?: number; ttlMs?: number; nowFn?: () => number }} [options]
 */
export function createUpdateDeduplicator(options = {}) {
  const maxEntries = options.maxEntries ?? 1000;
  const ttlMs = options.ttlMs ?? 3_600_000;
  const nowFn = options.nowFn ?? (() => Date.now());
  /** @type {Map<number, number>} */
  const seen = new Map();

  function prune(now) {
    for (const [id, expiresAt] of seen) {
      if (expiresAt <= now) {
        seen.delete(id);
      } else {
        break;
      }
    }
    while (seen.size >= maxEntries) {
      const oldestKey = seen.keys().next().value;
      if (oldestKey === undefined) break;
      seen.delete(oldestKey);
    }
  }

  return {
    /**
     * Marks updateId as processed. Returns true if new, false if duplicate.
     * @param {number} updateId
     * @returns {boolean}
     */
    markIfNew(updateId) {
      const now = nowFn();
      prune(now);
      const existingExpiry = seen.get(updateId);
      if (existingExpiry && existingExpiry > now) {
        return false;
      }
      seen.set(updateId, now + ttlMs);
      return true;
    },
    size() {
      return seen.size;
    },
  };
}

/**
 * Bounded in-memory per-chat language preference store.
 * @param {{ maxEntries?: number }} [options]
 */
export function createChatLanguageStore(options = {}) {
  const maxEntries = options.maxEntries ?? 5000;
  /** @type {Map<string, 'en' | 'ti' | 'am'>} */
  const langs = new Map();

  return {
    /**
     * @param {string | number} chatId
     * @param {string | undefined} telegramLangCode
     * @returns {'en' | 'ti' | 'am'}
     */
    get(chatId, telegramLangCode) {
      const key = String(chatId);
      const saved = langs.get(key);
      if (saved) return saved;
      return detectTelegramLanguage(telegramLangCode);
    },
    /**
     * @param {string | number} chatId
     * @param {'en' | 'ti' | 'am'} lang
     */
    set(chatId, lang) {
      const key = String(chatId);
      if (!langs.has(key) && langs.size >= maxEntries) {
        const oldestKey = langs.keys().next().value;
        if (oldestKey !== undefined) langs.delete(oldestKey);
      }
      langs.set(key, lang);
    },
  };
}

/**
 * Removes bot tokens or Telegram API URLs containing tokens from error strings.
 * @param {unknown} input
 * @param {string | undefined} token
 * @returns {string}
 */
export function redactTelegramSecrets(input, token) {
  let text = input instanceof Error ? input.message : String(input ?? 'Unknown error');
  if (token) {
    text = text.split(token).join('[REDACTED_BOT_TOKEN]');
  }
  return text.replace(/\/bot[^/\s]+\//gi, '/bot[REDACTED_BOT_TOKEN]/').slice(0, 300);
}

/**
 * Calls an official Telegram Bot API method safely without leaking the bot token.
 * @param {'sendMessage' | 'answerCallbackQuery'} method
 * @param {Record<string, unknown>} payload
 * @param {{ token?: string; fetchImpl?: typeof fetch; timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean; status: number; skipped?: boolean; description?: string; error?: string }>}
 */
export async function callTelegramApi(method, payload, options = {}) {
  const token = options.token;
  if (!token) {
    return {
      ok: false,
      status: 503,
      skipped: true,
      error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs =
    Number.isFinite(options.timeoutMs) && Number(options.timeoutMs) > 0
      ? Number(options.timeoutMs)
      : DEFAULT_TELEGRAM_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${TELEGRAM_API_BASE}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    /** @type {{ ok?: boolean; description?: string }} */
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok || data.ok === false) {
      return {
        ok: false,
        status: response.status || 502,
        description: redactTelegramSecrets(data.description || `HTTP ${response.status}`, token),
      };
    }

    return { ok: true, status: response.status || 200 };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      error: redactTelegramSecrets(error, token),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Constant-time check for Telegram's x-telegram-bot-api-secret-token header.
 * @param {string | undefined} provided
 * @param {string | undefined} expected
 * @returns {boolean}
 */
export function verifyTelegramWebhookSecret(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Processes an incoming Telegram webhook request end-to-end with secret verification,
 * Zod validation, update deduplication, multilingual replies, and official Bot API delivery.
 * @param {object} params
 * @param {unknown} params.body
 * @param {string | undefined} params.secretHeader
 * @param {Record<string, string | undefined>} params.env
 * @param {ReturnType<typeof createUpdateDeduplicator>} params.dedup
 * @param {ReturnType<typeof createChatLanguageStore>} params.langStore
 * @param {typeof fetch} [params.fetchImpl]
 * @param {(msg: string, detail?: string) => void} [params.logError]
 * @returns {Promise<{ status: number; json: Record<string, unknown> }>}
 */
export async function handleTelegramWebhookUpdate({
  body,
  secretHeader,
  env,
  dedup,
  langStore,
  fetchImpl,
  logError = (msg, detail) => console.error(msg, detail),
}) {
  if (!verifyTelegramWebhookSecret(secretHeader, env?.TELEGRAM_WEBHOOK_SECRET)) {
    return {
      status: 401,
      json: { error: 'Unauthorized Telegram webhook call.' },
    };
  }

  const parsedUpdate = TelegramUpdateSchema.safeParse(body);
  if (!parsedUpdate.success) {
    return {
      status: 400,
      json: { error: 'Invalid Telegram update payload.' },
    };
  }

  const update = parsedUpdate.data;
  if (!dedup.markIfNew(update.update_id)) {
    return {
      status: 200,
      json: { ok: true, duplicate: true, bot: TELEGRAM_BOT_HANDLE },
    };
  }

  const botToken = env?.TELEGRAM_BOT_TOKEN;
  const appUrl = resolveAppUrl(env || {});
  const timeoutMs = Number(env?.TELEGRAM_API_TIMEOUT_MS) || DEFAULT_TELEGRAM_TIMEOUT_MS;

  /** @type {string | number | undefined} */
  let chatId;
  /** @type {string | undefined} */
  let userLangCode;
  let commandText = '';
  /** @type {string | undefined} */
  let callbackQueryId;

  if (update.callback_query) {
    callbackQueryId = update.callback_query.id;
    chatId = update.callback_query.message?.chat?.id;
    userLangCode = update.callback_query.from?.language_code;
    const data = (update.callback_query.data || '').trim();
    if (data.startsWith('lang:')) {
      commandText = `/lang ${data.slice(5)}`;
    } else if (data.startsWith('cmd:')) {
      commandText = data.slice(4);
    } else {
      commandText = '/menu';
    }
  } else if (update.message) {
    chatId = update.message.chat.id;
    userLangCode = update.message.from?.language_code;
    commandText = update.message.text || '';
  } else {
    return {
      status: 200,
      json: { ok: true, ignored: true, bot: TELEGRAM_BOT_HANDLE },
    };
  }

  if (chatId === undefined || chatId === null) {
    return {
      status: 200,
      json: { ok: true, ignored: true, bot: TELEGRAM_BOT_HANDLE },
    };
  }

  const currentLang = langStore.get(chatId, userLangCode);
  const parsedCommand = parseTelegramCommand(commandText);
  const result = buildTelegramReply(parsedCommand, {
    lang: currentLang,
    appUrl,
    botHandle: TELEGRAM_BOT_HANDLE,
  });

  if (result.nextLang !== currentLang || parsedCommand.command === '/lang') {
    langStore.set(chatId, result.nextLang);
  }

  if (callbackQueryId) {
    const ack = await callTelegramApi(
      'answerCallbackQuery',
      { callback_query_id: callbackQueryId },
      { token: botToken, fetchImpl, timeoutMs }
    );
    if (!ack.ok && !ack.skipped) {
      logError('Telegram answerCallbackQuery failed:', ack.description || ack.error);
    }
  }

  const delivery = await callTelegramApi(
    'sendMessage',
    {
      chat_id: chatId,
      text: result.text,
      reply_markup: result.replyMarkup,
    },
    { token: botToken, fetchImpl, timeoutMs }
  );

  if (!delivery.ok && !delivery.skipped) {
    logError('Telegram sendMessage failed:', delivery.description || delivery.error);
  }

  return {
    status: 200,
    json: {
      ok: true,
      bot: TELEGRAM_BOT_HANDLE,
      command: result.command,
      language: result.nextLang,
      delivered: delivery.ok,
      ...(delivery.skipped ? { deliveryStatus: 'token_not_configured' } : {}),
    },
  };
}
