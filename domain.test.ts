import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  canAffordGeneration,
  deductCredits,
  filterLibraryItems,
  formatStoryAsScript,
  generateTelegramLinkCode,
  getAnnualSavingsPercent,
  getCreditCost,
  getPlanById,
  isStorableMediaUrl,
  isValidSafeUrl,
  validatePromptInput,
} from './domain';
import type { LibraryItem } from './types';

test('credit deduction and affordability enforce strict non-negative balances', () => {
  assert.equal(canAffordGeneration(120, 20), true);
  assert.equal(canAffordGeneration(10, 20), false);
  assert.equal(canAffordGeneration(-1, 5), false);
  assert.equal(deductCredits(120, 35), 85);
  assert.throws(() => deductCredits(10, 35), /Insufficient credits/);
});

test('video credit scaling reflects duration and resolution', () => {
  const base = getCreditCost('video', { durationSeconds: 10, resolution: '720p' });
  const longer4k = getCreditCost('video', { durationSeconds: 15, resolution: '4k' });
  assert.equal(base, 35);
  assert.ok(longer4k > base);
});

test('prompt validation enforces min and max blueprint limits', () => {
  assert.equal(validatePromptInput('hi').valid, false);
  assert.equal(validatePromptInput('A dramatic night chase across highland rooftops').valid, true);
  assert.equal(validatePromptInput('a'.repeat(BLUEPRINT_LIMITS.promptMaxLength + 1)).valid, false);
});

test('safe URL validation blocks javascript: and oversized Firestore media URLs', () => {
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('https://example.com/poster.jpg'), true);
  assert.equal(isValidSafeUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isStorableMediaUrl('data:image/png;base64,' + 'a'.repeat(1200)), false);
  assert.equal(isStorableMediaUrl('/src/assets/images/hero.jpg'), true);
});

test('Telegram link code generator matches blueprint pattern', () => {
  for (let i = 0; i < 10; i += 1) {
    const code = generateTelegramLinkCode(8);
    assert.match(code, BLUEPRINT_LIMITS.linkCodePattern);
  }
});

test('annual savings calculation matches creator plan discount', () => {
  const creator = getPlanById('creator');
  assert.equal(getAnnualSavingsPercent(creator), 21);
  assert.equal(getAnnualSavingsPercent(getPlanById('free')), 0);
});

test('library filtering filters by type, language, favorites, and query', () => {
  const items: LibraryItem[] = [
    {
      id: '1',
      ownerId: 'u1',
      type: 'action_scene',
      title: 'Asmara Rooftop Pursuit',
      prompt: 'rainy night chase',
      language: 'ti',
      creditsUsed: 8,
      source: 'web',
      isFavorite: true,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: '2',
      ownerId: 'u1',
      type: 'drama',
      title: 'Lanterns in the Courtyard',
      prompt: 'family reunion',
      language: 'am',
      creditsUsed: 12,
      source: 'telegram',
      isFavorite: false,
      createdAt: '2026-12-02T00:00:00.000Z',
      updatedAt: '2026-12-02T00:00:00.000Z',
    },
  ];
  assert.equal(filterLibraryItems(items, { language: 'ti' }).length, 1);
  assert.equal(filterLibraryItems(items, { favoritesOnly: true }).length, 1);
  assert.equal(filterLibraryItems(items, { query: 'courtyard' }).length, 1);
  assert.equal(filterLibraryItems(items, { type: 'movie' }).length, 0);
});

test('formatStoryAsScript produces clean screenplay text', () => {
  const script = formatStoryAsScript({
    title: 'Dawn Over the Ridge',
    logline: 'A messenger races to warn the highland valley.',
    genre: 'Action Drama',
    tone: 'Tense',
    estimatedRuntime: '12 min',
    characters: [{ name: 'Selam', role: 'Lead', description: 'Agile courier.' }],
    scenes: [
      {
        sceneNumber: 1,
        heading: 'EXT. HIGHLAND RIDGE - DAWN',
        cameraDirection: 'Wide tracking shot',
        action: 'Mist rolls past stone terraces.',
        dialogue: [{ character: 'Selam', line: 'We move before sunrise.' }],
      },
    ],
    formattedScript: '',
  });
  assert.ok(script.includes('DAWN OVER THE RIDGE'));
  assert.ok(script.includes('EXT. HIGHLAND RIDGE - DAWN'));
  assert.ok(script.includes('We move before sunrise.'));
});
