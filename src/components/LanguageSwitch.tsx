import type { SupportedLanguage } from '../shared/types';

interface LanguageSwitchProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  ariaLabel?: string;
}

const LANGUAGES: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'ti', label: 'ትግርኛ' },
  { code: 'am', label: 'አማርኛ' },
];

export function LanguageSwitch({
  value,
  onChange,
  ariaLabel = 'Language selector',
}: LanguageSwitchProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center p-1 rounded-lg bg-[#11161E] border border-[#F4F2ED]/10"
    >
      {LANGUAGES.map((lang) => {
        const active = value === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            aria-pressed={active}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              active
                ? 'bg-[#E2A83B] text-[#090C10]'
                : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
