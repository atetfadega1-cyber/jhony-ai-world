import { ArrowRight, Film, Image, PenTool } from 'lucide-react';
import {
  TELEGRAM_BOT_HANDLE,
  getLanguageShortLabel,
  getMediaTypeLabel,
  getPlanById,
} from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type { LibraryItem, PlanId, SupportedLanguage } from '../shared/types';
import { SafeImage } from './SafeImage';

export type StudioTab =
  | 'dashboard'
  | 'stories'
  | 'images'
  | 'videos'
  | 'library'
  | 'pricing'
  | 'telegram';

interface DashboardViewProps {
  language: SupportedLanguage;
  displayName: string;
  isSignedIn: boolean;
  creditsBalance: number;
  planId: PlanId;
  telegramLinked: boolean;
  libraryItems: LibraryItem[];
  onNavigate: (tab: StudioTab) => void;
  onSelectItem: (item: LibraryItem) => void;
  onOpenAuth: () => void;
}

export function DashboardView({
  language,
  displayName,
  isSignedIn,
  creditsBalance,
  planId,
  telegramLinked,
  libraryItems,
  onNavigate,
  onSelectItem,
  onOpenAuth,
}: DashboardViewProps) {
  const copy = getCopy(language);
  const plan = getPlanById(planId);
  const recent = libraryItems.slice(0, 4);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.dashboard.welcome}, {displayName}
        </h1>
        {!isSignedIn && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#E2A83B]/10 border border-[#E2A83B]/25 px-4 py-3 text-xs text-[#F4F2ED]">
            <span>{copy.dashboard.previewBanner}</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-md bg-[#E2A83B] text-[#090C10] font-semibold hover:bg-[#ECC060] transition-colors whitespace-nowrap"
            >
              {copy.actions.signIn}
            </button>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-5">
          <div className="text-xs text-[#9AA3B2]">{copy.dashboard.creditsAvailable}</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-[#E2A83B] mt-2">
            {creditsBalance.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-5">
          <div className="text-xs text-[#9AA3B2]">{copy.dashboard.activePlan}</div>
          <div className="text-2xl font-semibold text-[#F4F2ED] mt-2">{plan.name}</div>
        </div>
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-5">
          <div className="text-xs text-[#9AA3B2]">{copy.dashboard.savedCreations}</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-[#F4F2ED] mt-2">
            {libraryItems.length}
          </div>
        </div>
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-5">
          <div className="text-xs text-[#9AA3B2]">{copy.dashboard.telegramStatus}</div>
          <div className="text-base font-semibold text-[#F4F2ED] mt-2.5 truncate">
            {telegramLinked ? copy.dashboard.linked : copy.dashboard.notLinked}
          </div>
          <div className="text-[11px] font-mono text-[#9AA3B2] mt-0.5 truncate">
            {TELEGRAM_BOT_HANDLE}
          </div>
        </div>
      </div>

      {/* Quick Create */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#F4F2ED]">{copy.dashboard.quickCreate}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('stories')}
            className="text-left p-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/45 transition-colors space-y-3"
          >
            <PenTool className="w-5 h-5 text-[#E2A83B]" />
            <div>
              <div className="text-base font-semibold text-[#F4F2ED]">{copy.nav.stories}</div>
              <p className="text-xs text-[#9AA3B2] mt-1">
                Action scenes, movies, series, and dramas in EN · ትግርኛ · አማርኛ.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('images')}
            className="text-left p-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/45 transition-colors space-y-3"
          >
            <Image className="w-5 h-5 text-[#E2A83B]" />
            <div>
              <div className="text-base font-semibold text-[#F4F2ED]">{copy.nav.images}</div>
              <p className="text-xs text-[#9AA3B2] mt-1">
                Cinematic stills, posters, keyframes, and storyboards.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('videos')}
            className="text-left p-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/45 transition-colors space-y-3"
          >
            <Film className="w-5 h-5 text-[#E2A83B]" />
            <div>
              <div className="text-base font-semibold text-[#F4F2ED]">{copy.nav.videos}</div>
              <p className="text-xs text-[#9AA3B2] mt-1">
                Motion sequences with configurable framing, length, and resolution.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Creations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F4F2ED]">{copy.dashboard.recentLibrary}</h2>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#E2A83B] hover:text-[#ECC060]"
          >
            {copy.dashboard.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {recent.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectItem(item);
                onNavigate('library');
              }}
              className="text-left rounded-xl overflow-hidden bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/40 transition-colors flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#161D27]">
                <SafeImage
                  src={item.mediaUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1.5">
                <div className="text-[11px] text-[#9AA3B2]">
                  {getMediaTypeLabel(item.type)} · {getLanguageShortLabel(item.language)}
                </div>
                <div className="text-sm font-semibold text-[#F4F2ED] line-clamp-2">
                  {item.title}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
