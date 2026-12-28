import { useMemo, useState } from 'react';
import { Copy, Check, Download, Heart, Search, Trash2, X } from 'lucide-react';
import {
  filterLibraryItems,
  getLanguageShortLabel,
  getMediaTypeLabel,
} from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type { LibraryItem, MediaType, SupportedLanguage } from '../shared/types';
import { SafeImage } from './SafeImage';

interface LibraryViewProps {
  language: SupportedLanguage;
  items: LibraryItem[];
  onToggleFavorite: (item: LibraryItem) => Promise<void>;
  onDelete: (item: LibraryItem) => Promise<void>;
  onGoCreate: () => void;
  selectedItem: LibraryItem | null;
  onSelectItem: (item: LibraryItem | null) => void;
}

const TYPE_FILTERS: Array<MediaType | 'all'> = [
  'all',
  'script',
  'action_scene',
  'drama',
  'movie',
  'series',
  'image',
  'video',
];

export function LibraryView({
  language,
  items,
  onToggleFavorite,
  onDelete,
  onGoCreate,
  selectedItem,
  onSelectItem,
}: LibraryViewProps) {
  const copy = getCopy(language);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<MediaType | 'all'>('all');
  const [langFilter, setLangFilter] = useState<SupportedLanguage | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      filterLibraryItems(items, {
        type: typeFilter,
        language: langFilter,
        query: search,
        favoritesOnly,
      }),
    [items, typeFilter, langFilter, search, favoritesOnly]
  );

  async function handleCopy(item: LibraryItem) {
    const text = item.content || item.prompt;
    await navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  function handleDownload(item: LibraryItem) {
    const content = item.content || `${item.title}\n\n${item.prompt}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) || 'creation'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.library.title}
        </h1>
        <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.library.subtitle}</p>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9AA3B2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="library-search" className="sr-only">
              {copy.library.searchPlaceholder}
            </label>
            <input
              id="library-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.library.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] placeholder:text-[#667085] focus:border-[#E2A83B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="library-lang" className="sr-only">
              {copy.library.allLanguages}
            </label>
            <select
              id="library-lang"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as SupportedLanguage | 'all')}
              className="px-3 py-2 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-xs text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
            >
              <option value="all">{copy.library.allLanguages}</option>
              <option value="en">English</option>
              <option value="ti">ትግርኛ (Tigrinya)</option>
              <option value="am">አማርኛ (Amharic)</option>
            </select>

            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              aria-pressed={favoritesOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                favoritesOnly
                  ? 'bg-[#E2A83B] text-[#090C10] border-[#E2A83B]'
                  : 'bg-[#090C10] text-[#9AA3B2] border-[#F4F2ED]/12 hover:text-[#F4F2ED]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              {copy.library.favoritesOnly}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                typeFilter === t
                  ? 'bg-[#E2A83B]/18 text-[#E2A83B]'
                  : 'text-[#9AA3B2] hover:text-[#F4F2ED] hover:bg-[#1C2532]'
              }`}
            >
              {t === 'all' ? copy.library.allTypes : getMediaTypeLabel(t)}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-12 text-center space-y-4">
          <p className="text-sm text-[#9AA3B2]">{copy.library.emptyTitle}</p>
          <button
            type="button"
            onClick={onGoCreate}
            className="px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
          >
            {copy.library.emptyAction}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl overflow-hidden bg-[#11161E] border border-[#F4F2ED]/8 hover:border-[#F4F2ED]/20 transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                className="text-left flex-1 flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#161D27]">
                  <SafeImage
                    src={item.mediaUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#9AA3B2]">
                    <span>{getMediaTypeLabel(item.type)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getLanguageShortLabel(item.language)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.source === 'telegram' ? copy.library.sourceTelegram : copy.library.sourceWeb}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F4F2ED] line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#9AA3B2] line-clamp-2">
                    {item.summary || item.prompt}
                  </p>
                </div>
              </button>

              <div className="px-4 py-3 border-t border-[#F4F2ED]/8 flex items-center justify-between text-xs text-[#9AA3B2]">
                <span className="font-mono tabular-nums">{item.creditsUsed} credits</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item)}
                    aria-label={`${copy.actions.favorite} ${item.title}`}
                    className={`p-1.5 rounded-md transition-colors ${
                      item.isFavorite
                        ? 'text-[#E2A83B]'
                        : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    aria-label={`${copy.actions.download} ${item.title}`}
                    className="p-1.5 rounded-md text-[#9AA3B2] hover:text-[#F4F2ED] transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`${copy.actions.delete} ${item.title}`}
                    className="p-1.5 rounded-md text-[#9AA3B2] hover:text-[#EF4444] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-modal-title"
        >
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#11161E] border border-[#F4F2ED]/12 p-6 sm:p-8 space-y-6">
            <button
              type="button"
              onClick={() => onSelectItem(null)}
              aria-label={copy.actions.close}
              className="absolute right-4 top-4 p-2 rounded-lg text-[#9AA3B2] hover:text-[#F4F2ED] hover:bg-[#1C2532] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-8">
              <div className="text-xs text-[#9AA3B2]">
                {getMediaTypeLabel(selectedItem.type)} · {getLanguageShortLabel(selectedItem.language)}{' '}
                ·{' '}
                {selectedItem.source === 'telegram'
                  ? copy.library.sourceTelegram
                  : copy.library.sourceWeb}
              </div>
              <h2 id="library-modal-title" className="text-2xl font-semibold text-[#F4F2ED]">
                {selectedItem.title}
              </h2>
              {selectedItem.summary && (
                <p className="text-sm text-[#D0D5DD]">{selectedItem.summary}</p>
              )}
            </div>

            {selectedItem.mediaUrl && (
              <div className="rounded-lg overflow-hidden border border-[#F4F2ED]/10 max-h-80 bg-[#090C10]">
                <SafeImage
                  src={selectedItem.mediaUrl}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {selectedItem.content && (
              <div className="rounded-lg bg-[#090C10] border border-[#F4F2ED]/8 p-5">
                <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-[#F4F2ED] leading-relaxed">
                  {selectedItem.content}
                </pre>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F4F2ED]/8">
              <span className="text-xs font-mono tabular-nums text-[#9AA3B2]">
                {selectedItem.creditsUsed} credits used
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(selectedItem)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#F4F2ED]/16 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                >
                  {copiedId === selectedItem.id ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedId === selectedItem.id ? copy.actions.copied : copy.actions.copy}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(selectedItem)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copy.actions.download}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
