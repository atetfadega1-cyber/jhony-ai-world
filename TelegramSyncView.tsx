import { useState } from 'react';
import { Check, Copy, ExternalLink, RefreshCw } from 'lucide-react';
import { TELEGRAM_BOT_HANDLE } from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type { SupportedLanguage, TelegramLink } from '../shared/types';

interface TelegramSyncViewProps {
  language: SupportedLanguage;
  telegramLinked: boolean;
  telegramUsername?: string;
  activeLink: TelegramLink | null;
  onGenerateCode: () => Promise<void>;
}

const BOT_COMMANDS = [
  { cmd: '/start', desc: 'Open the welcome message, menu buttons, and website link.' },
  { cmd: '/menu', desc: 'Show quick action buttons and language switcher.' },
  { cmd: '/lang <ti|am|en>', desc: 'Switch bot replies between Tigrinya, Amharic, and English.' },
  { cmd: '/link <code>', desc: 'Connect Telegram directly to your web account.' },
  { cmd: '/credits', desc: 'Check your synced credit balance and active plan.' },
  { cmd: '/script <lang> <prompt>', desc: 'Write scripts, action scenes, or dramas (ti / am / en).' },
  { cmd: '/image <prompt>', desc: 'Generate a cinematic image and save it to your Library.' },
  { cmd: '/library', desc: 'List your latest creations shared with the website.' },
];

export function TelegramSyncView({
  language,
  telegramLinked,
  telegramUsername,
  activeLink,
  onGenerateCode,
}: TelegramSyncViewProps) {
  const copy = getCopy(language);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    setGenerating(true);
    try {
      await onGenerateCode();
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy() {
    if (!activeLink) return;
    await navigator.clipboard.writeText(`/link ${activeLink.code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.telegram.title}
        </h1>
        <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.telegram.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#F4F2ED]/8 pb-4">
            <div>
              <div className="text-sm font-semibold text-[#F4F2ED]">{TELEGRAM_BOT_HANDLE}</div>
              <div className="text-xs text-[#9AA3B2] mt-0.5">
                {telegramLinked
                  ? `${copy.dashboard.linked}${telegramUsername ? ` · @${telegramUsername}` : ''}`
                  : copy.dashboard.notLinked}
              </div>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              {copy.actions.generateCode}
            </button>
          </div>

          <div className="rounded-lg bg-[#090C10] border border-[#F4F2ED]/10 p-5 space-y-3">
            <div className="text-xs text-[#9AA3B2]">{copy.telegram.yourCode}</div>
            {activeLink ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-2xl sm:text-3xl font-semibold tracking-widest text-[#E2A83B]">
                    {activeLink.code}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#F4F2ED]/14 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? copy.actions.copied : copy.actions.copy}
                  </button>
                </div>
                <div className="text-xs text-[#9AA3B2]">
                  {copy.telegram.commandLabel}:{' '}
                  <code className="text-[#F4F2ED] font-mono">/link {activeLink.code}</code> ·{' '}
                  {copy.telegram.expiresIn}
                </div>
              </>
            ) : (
              <p className="text-sm text-[#9AA3B2]">{copy.telegram.noCode}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://t.me/${TELEGRAM_BOT_HANDLE.replace(/^@/, '')}${
                activeLink ? `?start=${encodeURIComponent(activeLink.code)}` : ''
              }`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {language === 'ti'
                ? `${TELEGRAM_BOT_HANDLE} ክፈት`
                : language === 'am'
                ? `${TELEGRAM_BOT_HANDLE} ክፈት`
                : `Open ${TELEGRAM_BOT_HANDLE}`}
            </a>
          </div>

          <ol className="space-y-2.5 text-sm text-[#D0D5DD]">
            <li>01. {copy.telegram.step1}</li>
            <li>02. {copy.telegram.step2}</li>
            <li>03. {copy.telegram.step3}</li>
          </ol>
        </div>

        <div className="lg:col-span-6 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#F4F2ED]">{copy.telegram.commandsTitle}</h2>
          <div className="divide-y divide-[#F4F2ED]/8">
            {BOT_COMMANDS.map((item) => (
              <div key={item.cmd} className="py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <code className="font-mono text-xs text-[#E2A83B] sm:w-48 shrink-0">
                  {item.cmd}
                </code>
                <span className="text-xs text-[#9AA3B2]">{item.desc}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#F4F2ED]/8 text-xs text-[#9AA3B2] space-y-1.5">
            <div className="font-semibold text-[#F4F2ED]">Shared Backend Endpoints</div>
            <div className="font-mono">POST /api/v1/telegram/webhook</div>
            <div className="font-mono">POST /api/v1/shared/generate-story</div>
            <div className="font-mono">POST /api/v1/shared/generate-image</div>
            <div className="font-mono">GET /api/v1/plans</div>
          </div>
        </div>
      </div>
    </div>
  );
}
