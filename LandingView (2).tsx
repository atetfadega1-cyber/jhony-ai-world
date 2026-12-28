import { useState } from 'react';
import { ArrowRight, Check, Film, Image, MessageSquare, PenTool } from 'lucide-react';
import { HERO_IMAGE, SHOWCASE_ITEMS } from '../data/showcase';
import {
  PLANS,
  TELEGRAM_BOT_HANDLE,
  getLanguageShortLabel,
  getMediaTypeLabel,
} from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type { LibraryItem, PlanId, SupportedLanguage } from '../shared/types';
import { LanguageSwitch } from './LanguageSwitch';
import { SafeImage } from './SafeImage';

interface LandingViewProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onOpenStudio: (tab?: 'dashboard' | 'stories' | 'images' | 'videos' | 'library' | 'pricing' | 'telegram') => void;
  onSelectShowcaseItem: (item: LibraryItem) => void;
  onChoosePlan: (planId: PlanId, cycle: 'monthly' | 'annual') => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export function LandingView({
  language,
  onLanguageChange,
  onOpenStudio,
  onSelectShowcaseItem,
  onChoosePlan,
  onOpenAuth,
}: LandingViewProps) {
  const copy = getCopy(language);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const studioCapabilities = [
    {
      id: 'stories' as const,
      icon: PenTool,
      title: 'Scripts, Action Scenes & Drama',
      meta: 'Tigrinya · Amharic · English',
      description:
        'Generate structured screenplays, kinetic action sequences, full movie treatments, series pilots, and character-driven dramas.',
    },
    {
      id: 'images' as const,
      icon: Image,
      title: 'AI Image Studio',
      meta: 'Keyframes · Posters · Storyboards',
      description:
        'Produce cinematic 35mm-style frames, character sheets, and promotional posters tailored to your aspect ratio and mood.',
    },
    {
      id: 'videos' as const,
      icon: Film,
      title: 'AI Video Studio',
      meta: '16:9 & 9:16 · 5s to 15s',
      description:
        'Render motion sequences from text prompts with selectable framing, duration, and resolution ready for preview and download.',
    },
    {
      id: 'telegram' as const,
      icon: MessageSquare,
      title: 'Shared Telegram Bot Sync',
      meta: TELEGRAM_BOT_HANDLE,
      description:
        'Generate on the go from Telegram using the exact same user account, credit ledger, subscription tier, and personal Library.',
    },
  ];

  return (
    <div className="bg-[#090C10] text-[#F4F2ED]">
      {/* Hero Section */}
      <section className="relative min-h-[620px] lg:min-h-[680px] flex items-end overflow-hidden border-b border-[#F4F2ED]/8">
        <SafeImage
          src={HERO_IMAGE}
          alt="Cinematic highland film production stage at golden hour"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090C10] via-[#090C10]/65 to-[#090C10]/30" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <p className="text-xs font-medium tracking-wide text-[#E2A83B]">
              {copy.hero.eyebrow}
            </p>
            <LanguageSwitch value={language} onChange={onLanguageChange} />
          </div>

          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08] text-[#F4F2ED]">
              {copy.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-[#D0D5DD] leading-relaxed max-w-2xl">
              {copy.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenStudio('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E2A83B] text-[#090C10] text-sm font-semibold hover:bg-[#ECC060] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#pricing"
                className="inline-flex items-center px-6 py-3 rounded-lg border border-[#F4F2ED]/20 bg-[#090C10]/40 backdrop-blur-sm text-sm font-medium text-[#F4F2ED] hover:border-[#F4F2ED]/40 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.hero.secondaryCta}
              </a>
            </div>
          </div>

          {/* Grounded Studio Metrics Row */}
          <div className="mt-12 pt-6 border-t border-[#F4F2ED]/12 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div>
              <div className="font-mono tabular-nums text-lg font-semibold text-[#F4F2ED]">120</div>
              <div className="text-xs text-[#9AA3B2] mt-0.5">{copy.hero.statsCredits}</div>
            </div>
            <div>
              <div className="font-mono tabular-nums text-lg font-semibold text-[#F4F2ED]">3</div>
              <div className="text-xs text-[#9AA3B2] mt-0.5">{copy.hero.statsLanguages}</div>
            </div>
            <div>
              <div className="font-mono tabular-nums text-lg font-semibold text-[#F4F2ED]">7</div>
              <div className="text-xs text-[#9AA3B2] mt-0.5">{copy.hero.statsFormats}</div>
            </div>
            <div>
              <div className="font-mono text-sm sm:text-base font-semibold text-[#F4F2ED] truncate">
                {TELEGRAM_BOT_HANDLE}
              </div>
              <div className="text-xs text-[#9AA3B2] mt-0.5">{copy.hero.statsBot}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Creations Showcase */}
      <section className="max-w-6xl mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
              {copy.landing.featuredTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#9AA3B2]">{copy.landing.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenStudio('library')}
            className="text-sm font-medium text-[#E2A83B] hover:text-[#ECC060] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            {copy.dashboard.viewAll} →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {SHOWCASE_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectShowcaseItem(item)}
              className="group text-left flex flex-col rounded-xl overflow-hidden bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/45 transition-colors"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#161D27]">
                <SafeImage
                  src={item.mediaUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#9AA3B2]">
                    <span>{getMediaTypeLabel(item.type)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getLanguageShortLabel(item.language)}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F4F2ED] line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#9AA3B2] leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>
                <div className="text-xs font-medium text-[#E2A83B] pt-2 border-t border-[#F4F2ED]/6">
                  Read script &amp; frame →
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Studio Capabilities */}
      <section className="border-y border-[#F4F2ED]/8 bg-[#0D1117]">
        <div className="max-w-6xl mx-auto px-6 py-20 lg:py-24">
          <div className="max-w-xl space-y-2 mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
              {copy.landing.studiosTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#9AA3B2]">{copy.landing.studiosSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {studioCapabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => onOpenStudio(cap.id)}
                  className="text-left p-6 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#E2A83B]/40 transition-colors flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#9AA3B2]">0{idx + 1}</span>
                    <Icon className="w-5 h-5 text-[#E2A83B]" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold text-[#F4F2ED]">{cap.title}</h3>
                    <p className="text-xs text-[#E2A83B]">{cap.meta}</p>
                    <p className="text-sm text-[#9AA3B2] leading-relaxed pt-1">{cap.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shared Telegram Bot Section */}
      <section id="telegram" className="max-w-6xl mx-auto px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <p className="text-xs font-medium text-[#E2A83B]">{TELEGRAM_BOT_HANDLE}</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
              {copy.landing.botTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#9AA3B2] leading-relaxed">
              {copy.landing.botSubtitle}
            </p>
            <div className="space-y-3 text-sm text-[#D0D5DD]">
              <p>01. {copy.telegram.step1}</p>
              <p>02. {copy.telegram.step2}</p>
              <p>03. {copy.telegram.step3}</p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenStudio('telegram')}
                className="px-5 py-2.5 rounded-lg bg-[#E2A83B] text-[#090C10] text-sm font-semibold hover:bg-[#ECC060] transition-colors"
              >
                {copy.actions.generateCode}
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/10 p-6 sm:p-8 space-y-5 font-mono text-xs sm:text-sm">
            <div className="flex items-center justify-between border-b border-[#F4F2ED]/8 pb-3 text-[#9AA3B2]">
              <span>{TELEGRAM_BOT_HANDLE}</span>
              <span>Shared API</span>
            </div>
            <div className="space-y-4">
              <div className="text-[#F4F2ED]">
                <span className="text-[#E2A83B]">/link</span> JHW84K2P
              </div>
              <p className="text-[#9AA3B2] font-sans text-sm">
                Account connected. Credits and personal Library are synced with your web studio.
              </p>
              <div className="text-[#F4F2ED]">
                <span className="text-[#E2A83B]">/script</span> ti ሓጺር ናይ ኣክሽን ትርኢት ኣብ ኣስመራ
              </div>
              <p className="text-[#9AA3B2] font-sans text-sm">
                Saved directly to your Library across web and Telegram. 8 credits used.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-[#F4F2ED]/8 bg-[#0D1117]">
        <div className="max-w-6xl mx-auto px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
                {copy.landing.pricingTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#9AA3B2]">{copy.landing.pricingSubtitle}</p>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-[#11161E] border border-[#F4F2ED]/10 self-start">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-[#E2A83B] text-[#090C10]'
                    : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
                }`}
              >
                {copy.landing.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  billingCycle === 'annual'
                    ? 'bg-[#E2A83B] text-[#090C10]'
                    : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
                }`}
              >
                {copy.landing.annual}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {PLANS.map((plan) => {
              const price = billingCycle === 'annual' ? plan.annualPriceUsd : plan.monthlyPriceUsd;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between p-6 rounded-xl border ${
                    plan.highlighted
                      ? 'bg-[#161D27] border-[#E2A83B]/60'
                      : 'bg-[#11161E] border-[#F4F2ED]/8'
                  }`}
                >
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[#F4F2ED]">{plan.name}</h3>
                      <p className="text-xs text-[#9AA3B2] mt-1">{plan.audience}</p>
                    </div>

                    <div className="pt-2">
                      <span className="text-3xl font-semibold font-mono tabular-nums text-[#F4F2ED]">
                        ${price}
                      </span>
                      <span className="text-xs text-[#9AA3B2] ml-1">{copy.pricing.perMonth}</span>
                      <div className="text-xs text-[#E2A83B] mt-1 font-mono tabular-nums">
                        {plan.creditsPerMonth.toLocaleString()} {copy.pricing.creditsPerMonth}
                      </div>
                    </div>

                    <ul className="space-y-2.5 pt-3 border-t border-[#F4F2ED]/8 text-xs text-[#D0D5DD]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#E2A83B] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChoosePlan(plan.id, billingCycle)}
                    className={`mt-6 w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                      plan.highlighted
                        ? 'bg-[#E2A83B] text-[#090C10] hover:bg-[#ECC060]'
                        : 'border border-[#F4F2ED]/16 text-[#F4F2ED] hover:border-[#E2A83B]/60'
                    }`}
                  >
                    {copy.actions.choosePlan}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#F4F2ED]/8 bg-[#090C10]">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9AA3B2]">
          <div className="space-y-1">
            <div className="font-semibold text-[#F4F2ED] tracking-tight">{copy.brand}</div>
            <p>{copy.landing.footerTagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenStudio('dashboard')}
              className="hover:text-[#F4F2ED] transition-colors"
            >
              {copy.nav.studio}
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('library')}
              className="hover:text-[#F4F2ED] transition-colors"
            >
              {copy.nav.library}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="hover:text-[#F4F2ED] transition-colors"
            >
              {copy.actions.register}
            </button>
            <span>© 2026 {copy.brand}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
