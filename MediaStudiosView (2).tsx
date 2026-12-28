import { useState, type FormEvent } from 'react';
import { Check, Download, Save } from 'lucide-react';
import {
  CREDIT_COSTS,
  canAffordGeneration,
  getCreditCost,
  validatePromptInput,
} from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type { LibraryItem, SupportedLanguage } from '../shared/types';
import { SafeImage } from './SafeImage';

interface MediaStudioProps {
  language: SupportedLanguage;
  creditsBalance: number;
  onSaveCreation: (
    item: Omit<LibraryItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
}

const IMAGE_STYLES = [
  '35mm Anamorphic Cinema',
  'Prestige TV Drama',
  'IMAX Historical Epic',
  'Noir Moody Lighting',
  'Golden Hour Documentary',
];

export function ImageStudioView({
  language,
  creditsBalance,
  onSaveCreation,
}: MediaStudioProps) {
  const copy = getCopy(language);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1:1' | '4:3' | '3:4' | '9:16'>('16:9');
  const [style, setStyle] = useState(IMAGE_STYLES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const cost = CREDIT_COSTS.image;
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
      setError(`Not enough credits. You need ${cost} credits.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), aspectRatio, style, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Image generation failed.');
      }
      setImageUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image generation failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!imageUrl) return;
    await onSaveCreation({
      type: 'image',
      title: prompt.trim().slice(0, 60) || 'AI Cinema Frame',
      prompt: prompt.trim(),
      language,
      summary: `${style} · ${aspectRatio}`,
      aspectRatio,
      style,
      creditsUsed: cost,
      source: 'web',
      isFavorite: false,
    });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.imageStudio.title}
        </h1>
        <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.imageStudio.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="img-prompt" className="block text-xs font-medium text-[#9AA3B2]">
              {copy.imageStudio.promptLabel}
            </label>
            <textarea
              id="img-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={copy.imageStudio.promptPlaceholder}
              className="w-full px-3.5 py-3 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] placeholder:text-[#667085] focus:border-[#E2A83B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="img-aspect" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.imageStudio.aspectLabel}
              </label>
              <select
                id="img-aspect"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as typeof aspectRatio)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value="16:9">16:9 Landscape</option>
                <option value="4:3">4:3 Cinema Frame</option>
                <option value="1:1">1:1 Square</option>
                <option value="3:4">3:4 Poster</option>
                <option value="9:16">9:16 Vertical</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="img-style" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.imageStudio.styleLabel}
              </label>
              <select
                id="img-style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                {IMAGE_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/25 rounded-lg px-3 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#F4F2ED]/8">
            <div className="text-xs text-[#9AA3B2]">
              {copy.imageStudio.creditCost}:{' '}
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

        <div className="xl:col-span-7 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 min-h-[420px] flex flex-col justify-center items-center">
          {!imageUrl && !loading && (
            <p className="text-sm text-[#9AA3B2] text-center max-w-sm">
              {copy.imageStudio.resultEmpty}
            </p>
          )}
          {loading && (
            <div className="w-full aspect-video rounded-lg bg-[#161D27] animate-pulse" />
          )}
          {imageUrl && !loading && (
            <div className="w-full space-y-4">
              <div className="rounded-lg overflow-hidden border border-[#F4F2ED]/10">
                <SafeImage src={imageUrl} alt={prompt} className="w-full h-auto object-contain" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savedNotice}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
                >
                  {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  {savedNotice ? 'Saved metadata' : copy.actions.saveToLibrary}
                </button>
                <a
                  href={imageUrl}
                  download="jhony-ai-world-frame.png"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#F4F2ED]/16 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copy.actions.download}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VideoStudioView({
  language,
  creditsBalance,
  onSaveCreation,
}: MediaStudioProps) {
  const copy = getCopy(language);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [duration, setDuration] = useState<'5s' | '10s' | '15s'>('10s');
  const [resolution, setResolution] = useState<'360p' | '720p' | '1080p' | '4k'>('720p');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const cost = getCreditCost('video', {
    durationSeconds: Number.parseInt(duration, 10),
    resolution,
  });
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
      setError(`Not enough credits. You need ${cost} credits.`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), aspectRatio, duration, resolution }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Video generation failed.');
      }
      setVideoUrl(data.videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video generation failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!videoUrl) return;
    await onSaveCreation({
      type: 'video',
      title: prompt.trim().slice(0, 60) || 'AI Video Clip',
      prompt: prompt.trim(),
      language,
      summary: `${aspectRatio} · ${duration} · ${resolution}`,
      aspectRatio,
      duration,
      creditsUsed: cost,
      source: 'web',
      isFavorite: false,
    });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
          {copy.videoStudio.title}
        </h1>
        <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.videoStudio.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="vid-prompt" className="block text-xs font-medium text-[#9AA3B2]">
              {copy.videoStudio.promptLabel}
            </label>
            <textarea
              id="vid-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={copy.videoStudio.promptPlaceholder}
              className="w-full px-3.5 py-3 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-sm text-[#F4F2ED] placeholder:text-[#667085] focus:border-[#E2A83B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="vid-aspect" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.videoStudio.aspectLabel}
              </label>
              <select
                id="vid-aspect"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as typeof aspectRatio)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-xs text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="vid-duration" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.videoStudio.durationLabel}
              </label>
              <select
                id="vid-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value as typeof duration)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-xs text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value="5s">5s</option>
                <option value="10s">10s</option>
                <option value="15s">15s</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="vid-res" className="block text-xs font-medium text-[#9AA3B2]">
                {copy.videoStudio.resolutionLabel}
              </label>
              <select
                id="vid-res"
                value={resolution}
                onChange={(e) => setResolution(e.target.value as typeof resolution)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C10] border border-[#F4F2ED]/12 text-xs text-[#F4F2ED] focus:border-[#E2A83B] focus:outline-none"
              >
                <option value="360p">360p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="4k">4K</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/25 rounded-lg px-3 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#F4F2ED]/8">
            <div className="text-xs text-[#9AA3B2]">
              {copy.videoStudio.creditCost}:{' '}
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

        <div className="xl:col-span-7 rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-6 min-h-[420px] flex flex-col justify-center items-center">
          {!videoUrl && !loading && (
            <p className="text-sm text-[#9AA3B2] text-center max-w-sm">
              {copy.videoStudio.resultEmpty}
            </p>
          )}
          {loading && (
            <div className="w-full aspect-video rounded-lg bg-[#161D27] animate-pulse flex items-center justify-center text-xs text-[#9AA3B2]">
              Rendering video clip on the server...
            </div>
          )}
          {videoUrl && !loading && (
            <div className="w-full space-y-4">
              <video
                src={videoUrl}
                controls
                className="w-full rounded-lg border border-[#F4F2ED]/10 bg-black"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savedNotice}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
                >
                  {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  {savedNotice ? 'Saved metadata' : copy.actions.saveToLibrary}
                </button>
                <a
                  href={videoUrl}
                  download="jhony-ai-world-video.mp4"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#F4F2ED]/16 text-xs text-[#F4F2ED] hover:border-[#F4F2ED]/30 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copy.actions.download}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
