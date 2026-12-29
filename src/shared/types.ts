export type SupportedLanguage = 'en' | 'ti' | 'am';

export type MediaType =
  | 'image'
  | 'video'
  | 'script'
  | 'action_scene'
  | 'movie'
  | 'series'
  | 'drama';

export type StoryFormat = 'script' | 'action_scene' | 'movie' | 'series' | 'drama';

export type PlanId = 'free' | 'creator' | 'filmmaker' | 'studio';

export type PaymentProvider = 'stripe' | 'chapa' | 'telebirr' | 'cbe_birr';

export type GenerationSource = 'web' | 'telegram';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferredLanguage: SupportedLanguage;
  planId: PlanId;
  creditsBalance: number;
  totalGenerations: number;
  telegramLinked: boolean;
  telegramUsername?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryItem {
  id: string;
  ownerId: string;
  type: MediaType;
  title: string;
  prompt: string;
  language: SupportedLanguage;
  summary?: string;
  content?: string;
  mediaUrl?: string;
  aspectRatio?: string;
  duration?: string;
  style?: string;
  creditsUsed: number;
  source: GenerationSource;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreditTransaction {
  id: string;
  ownerId: string;
  kind:
    | 'starter_grant'
    | 'generation_spend'
    | 'subscription_upgrade'
    | 'credit_pack'
    | 'telegram_spend'
    | 'refund';
  amount: number;
  balanceAfter: number;
  description: string;
  provider: 'system' | PaymentProvider;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export interface TelegramLink {
  id: string;
  ownerId: string;
  code: string;
  status: 'pending' | 'linked' | 'expired';
  botHandle: string;
  createdAt: string;
  expiresAt: string;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  audience: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  creditsPerMonth: number;
  maxVideoDuration: string;
  resolution: string;
  telegramSync: boolean;
  commercialRights: boolean;
  features: string[];
  highlighted?: boolean;
}

export interface CreditPack {
  id: string;
  credits: number;
  priceUsd: number;
  label: string;
  bonusCredits: number;
}

export interface StructuredStoryOutput {
  title: string;
  logline: string;
  genre: string;
  tone: string;
  estimatedRuntime: string;
  characters: Array<{
    name: string;
    role: string;
    description: string;
  }>;
  scenes: Array<{
    sceneNumber: number;
    heading: string;
    cameraDirection: string;
    action: string;
    dialogue: Array<{
      character: string;
      line: string;
    }>;
  }>;
  formattedScript: string;
}
