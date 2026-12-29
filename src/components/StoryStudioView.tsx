import { useState, type FormEvent } from 'react';
import { Check, Copy, Download, Save } from 'lucide-react';
import {
  CREDIT_COSTS,
  canAffordGeneration,
  getLanguageDisplayName,
  validatePromptInput,
} from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type {
  LibraryItem,
  StoryFormat,
  StructuredStoryOutput,
  SupportedLanguage,
} from '../shared/types';

interface StoryStudioViewProps {
  language: SupportedLanguage;
  creditsBalance: number;
  onSaveCreation: (
    item: Omit<LibraryItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
}

const FORMAT_OPTIONS: Array<{ id: StoryFormat; label: string }> = [
  { id: 'script', label: 'Script' },
  { id: 'action_scene', label: 'Action Scene' },
  { id: 'movie', label: 'Movie' },
  { id: 'series', label: 'Series' },
  { id: 'drama', label: 'Drama' },
];

export function StoryStudioView({
  language,
  creditsBalance,
  onSaveCreation,
}: StoryStudioViewProps) {
  const copy = getCopy(language);
  const [format, setFormat] = useState<StoryFormat>('action_scene');
  const [outputLanguage, setOutputLanguage] = useState<SupportedLanguage>(language);
  const [genre, setGenre] = useState('Thriller');
  const [tone, setTone] = useState('Cinematic & Tense');
  const [sceneCount, setSceneCount] = useState(3);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<StructuredStoryOutput | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const cost = CREDIT_COSTS[format];
  const affordable = canAffordGeneration(creditsBalance, cost);

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    const check = validatePromptInput(prompt);
    if (!check.valid) {
      setError(check.error ?? 'Invalid prompt.');
      return;
    }
    if (!affordable) {
      setError(`Not enough credits. You need ${cost} credits for this format.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          format,
          language: outputLanguage,
          genre,
          tone,
          sceneCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Story generation failed.');
      }
      setResult(data.story);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result || saving) return;
    setSaving(true);
    setError('');
    try {
      await onSaveCreation({
        type: format,
        title: result.title,
        prompt: prompt.trim(),
        language: outputLanguage,
        summary: result.logline,
        content: result.formattedScript,
        style: `${result.genre} · ${result.tone}`,
        duration: result.estimatedRuntime,
        creditsUsed: cost,
        source: 'web',
        isFavorite: false,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save to Library.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.formattedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownload() {
    if (!result) return;
    const blob = new Blob([result.formattedScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) || 'script'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.storyStudio.title}
        </h1>
        <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.storyStudio.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 space-y-5"
        >
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#9AA3B2]">
              {copy.storyStudio.formatLabel}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormat(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    format === opt.id
                      ? 'bg-[#E2A83B] text-[#090C10]'
                      : 'bg-[#090C10] border border-[#F4F2ED]/10 text-[#9AA3B2] hover:text-[#F4F2ED]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="story-lang" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.storyStudio.languageLabel}
              </label>
              <select
                id="story-lang"
                value={outputLanguage}
                onChange={(e) => setOutputLanguage(e.target.value as SupportedLanguage)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value="en">{getLanguageDisplayName('en')}</option>
                <option value="ti">{getLanguageDisplayName('ti')}</option>
                <option value="am">{getLanguageDisplayName('am')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="story-scenes" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.storyStudio.scenesLabel}
              </label>
              <select
                id="story-scenes"
                value={sceneCount}
                onChange={(e) => setSceneCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value={2}>2 scenes</option>
                <option value={3}>3 scenes</option>
                <option value={4}>4 scenes</option>
                <option value={5}>5 scenes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="story-genre" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.storyStudio.genreLabel}
              </label>
              <input
                id="story-genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="story-tone" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.storyStudio.toneLabel}
              </label>
              <input
                id="story-tone"
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="story-prompt" className="block text-xs font-medium text-[#9AA3B2]">
              {copy.storyStudio.promptLabel}
            </label>
            <textarea
              id="story-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={2000}
              placeholder={copy.storyStudio.promptPlaceholder}
              className="w-full px-3.5 py-3 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] placeholder:text-[#667085] focus:border-[#E2A83B] focus:outline-none resize-y"
            />
          </div>

          {error && (
            <p className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/25 rounded-lg px-3 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#F4F2ED]/8">
            <div className="text-xs text-[#9AA3B2]">
              {copy.storyStudio.creditCost}:{' '}
              <span className="font-mono tabular-nums text-[#F4F2ED] font-semibold">
                {cost} credits
              </span>
            </div>
            <button
              type="submit"
              disabled={loading || !affordable}
              className="px-5 py-2.5 rounded-lg bg-[#E2A83B] text-[#090C10] text-sm font-semibold hover:bg-[#ECC060] transition-colors disabled:opacity-50"
            >
              {loading ? copy.actions.generating : copy.actions.generate}
            </button>
          </div>
        </form>

        {/* Output Viewer */}
        <div className="xl:col-span-7 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 min-h-[460px] flex flex-col">
          {!result && !loading && (
            <div className="flex-1 flex items-center justify-center text-center text-sm text-[#9AA3B2] px-6">
              {copy.storyStudio.resultEmpty}
            </div>
          )}

          {loading && (
            <div className="flex-1 flex flex-col justify-center space-y-4 animate-pulse">
              <div className="h-7 bg-[#1C2532] rounded w-2/3" />
              <div className="h-4 bg-[#1C2532] rounded w-full" />
              <div className="h-4 bg-[#1C2532] rounded w-5/6" />
              <div className="h-32 bg-[#161D27] rounded w-full mt-4" />
            </div>
          )}

          {result && !loading && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F2ED]/8 pb-5">
                <div className="space-y-1.5 max-w-xl">
                  <div className="text-xs text-[#9AA3B2]">
                    {result.genre} · {result.tone} · {result.estimatedRuntime}
                  </div>
                  <h2 className="text-2xl font-semibold text-[#F4F2ED]">{result.title}</h2>
                  <p className="text-sm text-[#D0D5DD]">{result.logline}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || savedNotice}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors disabled:opacity-70"
                  >
                    {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    {savedNotice ? 'Saved' : copy.actions.saveToLibrary}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#F4F2ED]/14 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? copy.actions.copied : copy.actions.copy}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#F4F2ED]/14 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {copy.actions.download}
                  </button>
                </div>
              </div>

              {result.characters.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-[#E2A83B] tracking-wide">
                    {copy.storyStudio.characters}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.characters.map((char, idx) => (
                      <div
                        key={`${char.name}-${idx}`}
                        className="p-3.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/8"
                      >
                        <div className="text-sm font-semibold text-[#F4F2ED]">
                          {char.name}{' '}
                          <span className="text-xs font-normal text-[#9AA3B2]">· {char.role}</span>
                        </div>
                        <p className="text-xs text-[#9AA3B2] mt-1 leading-relaxed">
                          {char.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-[#E2A83B] tracking-wide">
                  {copy.storyStudio.scenes}
                </h3>
                {result.scenes.map((scene) => (
                  <div
                    key={scene.sceneNumber}
                    className="p-4 rounded-lg bg-[#090C10] border border-[#F4F2ED]/8 space-y-2.5"
                  >
                    <div className="font-mono text-xs font-semibold text-[#F4F2ED]">
                      {scene.sceneNumber}. {scene.heading}
                    </div>
                    <div className="text-xs text-[#9AA3B2] italic">{scene.cameraDirection}</div>
                    <p className="text-sm text-[#D0D5DD] leading-relaxed">{scene.action}</p>
                    {scene.dialogue.length > 0 && (
                      <div className="pt-2 space-y-2 border-t border-[#F4F2ED]/6">
                        {scene.dialogue.map((d, idx) => (
                          <div key={idx} className="text-sm">
                            <span className="font-semibold text-[#E2A83B]">{d.character}: </span>
                            <span className="text-[#F4F2ED]">{d.line}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
