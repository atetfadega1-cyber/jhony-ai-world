// @ts-check

/**
 * Shared pure domain logic for JHONY AI WORLD (web + @JhonyAIWorldBot).
 * Mirrors src/shared/domain.ts for direct Node.js / ESM runtime imports.
 */

/** @typedef {import('./types').MediaType} MediaType */
/** @typedef {import('./types').PlanDefinition} PlanDefinition */
/** @typedef {import('./types').PlanId} PlanId */
/** @typedef {import('./types').CreditPack} CreditPack */
/** @typedef {import('./types').LibraryItem} LibraryItem */
/** @typedef {import('./types').StoryFormat} StoryFormat */
/** @typedef {import('./types').StructuredStoryOutput} StructuredStoryOutput */
/** @typedef {import('./types').SupportedLanguage} SupportedLanguage */

export const TELEGRAM_BOT_HANDLE = '@JhonyAIWorldBot';
export const STARTER_CREDITS = 120;

export const BLUEPRINT_LIMITS = Object.freeze({
  idMaxLength: 128,
  displayNameMaxLength: 100,
  titleMaxLength: 160,
  promptMaxLength: 2000,
  summaryMaxLength: 600,
  contentMaxLength: 30000,
  mediaUrlMaxLength: 1000,
  aspectRatioMaxLength: 20,
  durationMaxLength: 20,
  styleMaxLength: 80,
  descriptionMaxLength: 240,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  linkCodePattern: /^[A-Z0-9]{6,12}$/,
});

/** @type {Record<MediaType, number>} */
export const CREDIT_COSTS = {
  script: 5,
  action_scene: 8,
  drama: 12,
  series: 16,
  movie: 20,
  image: 10,
  video: 35,
};

/** @type {PlanDefinition[]} */
export const PLANS = [
  {
    id: 'free',
    name: 'Starter',
    audience: 'For exploring multilingual storytelling',
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    creditsPerMonth: 120,
    maxVideoDuration: '5s preview',
    resolution: '720p',
    telegramSync: true,
    commercialRights: false,
    features: [
      '120 starter credits on signup',
      'Tigrinya, Amharic & English scripts',
      'Personal Library sync',
      'Basic @JhonyAIWorldBot link',
    ],
  },
  {
    id: 'creator',
    name: 'Creator',
    audience: 'For independent writers and content makers',
    monthlyPriceUsd: 19,
    annualPriceUsd: 15,
    creditsPerMonth: 800,
    maxVideoDuration: '10s clips',
    resolution: '1080p',
    telegramSync: true,
    commercialRights: true,
    features: [
      '800 monthly credits',
      'Images, scripts, action scenes & dramas',
      'Priority @JhonyAIWorldBot queue',
      'Commercial usage rights',
    ],
    highlighted: true,
  },
  {
    id: 'filmmaker',
    name: 'Filmmaker',
    audience: 'For directors developing movies and series',
    monthlyPriceUsd: 49,
    annualPriceUsd: 39,
    creditsPerMonth: 2500,
    maxVideoDuration: '15s clips',
    resolution: '2K',
    telegramSync: true,
    commercialRights: true,
    features: [
      '2,500 monthly credits',
      'Multi-episode series & full feature outlines',
      'High-resolution cinematic image exports',
      'Full web & Telegram Library history',
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    audience: 'For production houses and broadcast teams',
    monthlyPriceUsd: 129,
    annualPriceUsd: 99,
    creditsPerMonth: 8000,
    maxVideoDuration: '15s clips',
    resolution: '4K',
    telegramSync: true,
    commercialRights: true,
    features: [
      '8,000 monthly credits',
      'Dedicated shared API throughput',
      '4K frame exports & storyboard packs',
      'Multi-language localization workflows',
    ],
  },
];

/** @type {CreditPack[]} */
export const CREDIT_PACKS = [
  { id: 'pack_250', credits: 250, bonusCredits: 0, priceUsd: 9, label: 'Quick Top-Up' },
  { id: 'pack_750', credits: 750, bonusCredits: 100, priceUsd: 24, label: 'Production Pack' },
  { id: 'pack_2000', credits: 2000, bonusCredits: 400, priceUsd: 59, label: 'Feature Pack' },
];

/**
 * @param {MediaType} type
 * @param {{ durationSeconds?: number; resolution?: string }} [options]
 * @returns {number}
 */
export function getCreditCost(type, options) {
  const base = CREDIT_COSTS[type];
  if (type === 'video' && options) {
    let multiplier = 1;
    if ((options.durationSeconds ?? 10) > 10) multiplier += 0.5;
    if (options.resolution === '1080p') multiplier += 0.3;
    if (options.resolution === '4k') multiplier += 0.8;
    return Math.round(base * multiplier);
  }
  return base;
}

/**
 * @param {number} balance
 * @param {number} cost
 * @returns {boolean}
 */
export function canAffordGeneration(balance, cost) {
  if (!Number.isFinite(balance) || !Number.isFinite(cost)) return false;
  if (cost < 0 || balance < 0) return false;
  return balance >= cost;
}

/**
 * @param {number} balance
 * @param {number} cost
 * @returns {number}
 */
export function deductCredits(balance, cost) {
  if (!canAffordGeneration(balance, cost)) {
    throw new Error('Insufficient credits for this generation.');
  }
  return Math.max(0, Math.floor(balance - cost));
}

/**
 * @param {PlanId} planId
 * @returns {PlanDefinition}
 */
export function getPlanById(planId) {
  return PLANS.find((plan) => plan.id === planId) ?? PLANS[0];
}

/**
 * @param {PlanDefinition} plan
 * @returns {number}
 */
export function getAnnualSavingsPercent(plan) {
  if (plan.monthlyPriceUsd <= 0 || plan.annualPriceUsd >= plan.monthlyPriceUsd) return 0;
  return Math.round(((plan.monthlyPriceUsd - plan.annualPriceUsd) / plan.monthlyPriceUsd) * 100);
}

/**
 * @param {string} input
 * @returns {string}
 */
export function sanitizeId(input) {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, BLUEPRINT_LIMITS.idMaxLength);
  return cleaned || `item_${Date.now()}`;
}

/**
 * @param {string} value
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateForBlueprint(value, maxLength) {
  return value.trim().slice(0, maxLength);
}

/**
 * @param {string | undefined} url
 * @returns {boolean}
 */
export function isValidSafeUrl(url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * @param {string | undefined} url
 * @returns {boolean}
 */
export function isStorableMediaUrl(url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.length > BLUEPRINT_LIMITS.mediaUrlMaxLength) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * @param {number} [length=8]
 * @returns {string}
 */
export function generateTelegramLinkCode(length = 8) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * alphabet.length);
    result += alphabet[idx];
  }
  return result;
}

/**
 * @param {SupportedLanguage} lang
 * @returns {string}
 */
export function getLanguageDisplayName(lang) {
  switch (lang) {
    case 'ti':
      return 'ትግርኛ (Tigrinya)';
    case 'am':
      return 'አማርኛ (Amharic)';
    case 'en':
    default:
      return 'English';
  }
}

/**
 * @param {SupportedLanguage} lang
 * @returns {string}
 */
export function getLanguageShortLabel(lang) {
  switch (lang) {
    case 'ti':
      return 'ትግርኛ';
    case 'am':
      return 'አማርኛ';
    case 'en':
    default:
      return 'EN';
  }
}

/**
 * @param {MediaType} type
 * @returns {string}
 */
export function getMediaTypeLabel(type) {
  switch (type) {
    case 'image':
      return 'Image';
    case 'video':
      return 'Video';
    case 'script':
      return 'Script';
    case 'action_scene':
      return 'Action Scene';
    case 'movie':
      return 'Movie';
    case 'series':
      return 'Series';
    case 'drama':
      return 'Drama';
  }
}

/**
 * @param {MediaType} type
 * @returns {boolean}
 */
export function isStoryFormat(type) {
  return (
    type === 'script' ||
    type === 'action_scene' ||
    type === 'movie' ||
    type === 'series' ||
    type === 'drama'
  );
}

/**
 * @param {StructuredStoryOutput} story
 * @returns {string}
 */
export function formatStoryAsScript(story) {
  /** @type {string[]} */
  const lines = [];
  lines.push(story.title.toUpperCase());
  lines.push(`${story.genre} · ${story.tone} · ${story.estimatedRuntime}`);
  lines.push('');
  lines.push(`LOGLINE: ${story.logline}`);
  lines.push('');

  if (story.characters.length > 0) {
    lines.push('CHARACTERS');
    for (const char of story.characters) {
      lines.push(`- ${char.name} (${char.role}): ${char.description}`);
    }
    lines.push('');
  }

  for (const scene of story.scenes) {
    lines.push(`SCENE ${scene.sceneNumber} — ${scene.heading}`);
    if (scene.cameraDirection) {
      lines.push(`[CAMERA: ${scene.cameraDirection}]`);
    }
    lines.push(scene.action);
    lines.push('');
    for (const turn of scene.dialogue) {
      lines.push(`${turn.character.toUpperCase()}`);
      lines.push(`  ${turn.line}`);
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

/**
 * @param {LibraryItem[]} items
 * @param {{ type?: MediaType | 'all'; language?: SupportedLanguage | 'all'; query?: string; favoritesOnly?: boolean }} options
 * @returns {LibraryItem[]}
 */
export function filterLibraryItems(items, options) {
  const q = (options.query ?? '').trim().toLowerCase();
  return items.filter((item) => {
    if (options.type && options.type !== 'all' && item.type !== options.type) return false;
    if (options.language && options.language !== 'all' && item.language !== options.language) {
      return false;
    }
    if (options.favoritesOnly && !item.isFavorite) return false;
    if (q) {
      const hay = `${item.title} ${item.prompt} ${item.summary ?? ''} ${item.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * @param {string} prompt
 * @returns {{ valid: boolean; error?: string }}
 */
export function validatePromptInput(prompt) {
  const trimmed = prompt.trim();
  if (trimmed.length < 6) {
    return { valid: false, error: 'Please describe your idea with at least 6 characters.' };
  }
  if (trimmed.length > BLUEPRINT_LIMITS.promptMaxLength) {
    return {
      valid: false,
      error: `Prompt must be ${BLUEPRINT_LIMITS.promptMaxLength} characters or fewer.`,
    };
  }
  return { valid: true };
}
