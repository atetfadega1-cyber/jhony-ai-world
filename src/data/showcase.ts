import type { LibraryItem } from '../shared/types';

export const HERO_IMAGE = '/src/assets/images/hero_cinema_stage_1798475181820.jpg';

export const SHOWCASE_ITEMS: LibraryItem[] = [
  {
    id: 'showcase_action_rooftop',
    ownerId: 'showcase',
    type: 'action_scene',
    title: 'Night Pursuit Above the Old Quarter',
    prompt:
      'High-stakes rooftop pursuit during a light evening rain overlooking warm sodium-lit avenues, anamorphic handheld tracking.',
    language: 'en',
    summary: 'Three-beat rooftop stunt sequence with camera pacing cues and crisp dialogue.',
    content: `NIGHT PURSUIT ABOVE THE OLD QUARTER
Action Thriller · Kinetic · 4 min

SCENE 1 — EXT. SLATE ROOFTOPS - NIGHT
[CAMERA: Low anamorphic tracking shot skimming wet slate.]
Rain beads across copper gutters. DANI (30s) vaults a stone chimney just as footsteps pound behind her. Warm streetlamps ignite the mist below.

DANI
(into earpiece)
South ridge is blocked. I am taking the skylight line.

SCENE 2 — EXT. NARROW BRIDGE - NIGHT
[CAMERA: Fast push-in, shutter-angle snap.]
She slides under a steel antenna mast, sparks flaring from a snapped cable. Her pursuer drops two meters back onto the slick ledge.`,
    mediaUrl: '/src/assets/images/showcase_action_scene_1798475182200.jpg',
    aspectRatio: '16:9',
    style: 'Anamorphic 35mm',
    creditsUsed: 8,
    source: 'web',
    isFavorite: true,
    createdAt: '2026-12-20T18:30:00.000Z',
    updatedAt: '2026-12-20T18:30:00.000Z',
  },
  {
    id: 'showcase_drama_courtyard',
    ownerId: 'showcase',
    type: 'drama',
    title: 'ፋኖስ ኣብ መጋበርያ (Lantern in the Courtyard)',
    prompt:
      'Two estranged siblings meet quietly across a wooden table in a stone courtyard at twilight to decide the fate of their family home.',
    language: 'ti',
    summary: 'Tigrinya intimate family drama exploring memory, loyalty, and forgiveness at dusk.',
    content: `ፋኖስ ኣብ መጋበርያ
ድራማ · ትግርኛ · 6 ደቒቕ

ትርኢት 1 — ወጻኢ. ናይ እምኒ ገዛ - ምሽት
[ካሜራ: ቀስ ዝበለ ናይ ቅርበት ስእሊ ኣብ ብርሃን ፋኖስ።]
ኣብ ማእከል እቲ ጸጥ ዝበለ ገዛ ሓንቲ ፋኖስ ትበርህ። ሰላምን ዳዊትን ብዘይ ቃል ንሓድሕዶም ይጥምቱ።

ሰላም
እዚ ገዛ ዝተሃንጸ ብእምኒ ጥራይ ኣይኮነን። ብተዝካር ኣቦና እዩ።

ዳዊት
ኣይረሳዕኩን። ግን ሕጂ ሓድሽ መገዲ ክንመርጽ ኣለና።`,
    mediaUrl: '/src/assets/images/showcase_drama_series_1798475183055.jpg',
    aspectRatio: '4:3',
    style: 'Prestige Television',
    creditsUsed: 12,
    source: 'web',
    isFavorite: true,
    createdAt: '2026-12-21T14:15:00.000Z',
    updatedAt: '2026-12-21T14:15:00.000Z',
  },
  {
    id: 'showcase_epic_arches',
    ownerId: 'showcase',
    type: 'movie',
    title: 'የተራራው በር (Gate of the Highlands)',
    prompt:
      'An archivist discovers monumental carved arches opening onto a hidden canyon civilization at sunrise.',
    language: 'am',
    summary: 'Amharic epic feature opening act blending highland heritage with speculative cinema.',
    content: `የተራራው በር
ታሪካዊ ሳይንስ ፊክሽን · አማርኛ · 115 ደቂቃ

ትዕይንት 1 — ውጭ. የድንጋይ መተላለፊያ - ንጋት
[ካሜራ: ሰፊ የ IMAX እይታ፣ ወርቃማ የጸሀይ ብርሃን።]
ብናይ ቀደም ምልክቶች የተቀረጹ ታላላቅ ቅስቶች በጉም ውስጥ ይታያሉ። ታሪክ ተመራማሪው ኤልያስ ከመግቢያው አጠገብ ቆሞ ወደ ሸለቆው ይመለከታል።

ኤልያስ
ከሺህ ዓመታት በኋላም በሩ አሁንም ክፍት ነው።`,
    mediaUrl: '/src/assets/images/showcase_epic_movie_1798475184970.jpg',
    aspectRatio: '4:3',
    style: 'IMAX Epic',
    creditsUsed: 20,
    source: 'telegram',
    isFavorite: false,
    createdAt: '2026-12-22T09:40:00.000Z',
    updatedAt: '2026-12-22T09:40:00.000Z',
  },
  {
    id: 'showcase_series_bible',
    ownerId: 'showcase',
    type: 'series',
    title: 'The Celluloid Shadow',
    prompt:
      'A six-episode mystery series about a film restorer who uncovers forgotten reels changing a city’s modern history.',
    language: 'en',
    summary: 'Six-episode pilot structure with ensemble cast notes and ending cliffhanger.',
    content: `THE CELLULOID SHADOW
Mystery Series · Neo-Noir · 6 Episodes × 45 min

EPISODE 1 — THE MISSING REEL
[CAMERA: Macro glide over brass film sprocket and handwritten script margins.]
Under a single tungsten desk lamp, archivist HANA threads a brittle 35mm strip labeled only with a date. Frame 42 reveals a witness everyone thought vanished.`,
    mediaUrl: '/src/assets/images/showcase_script_director_1798475183141.jpg',
    aspectRatio: '3:4',
    style: 'Editorial Noir',
    creditsUsed: 16,
    source: 'web',
    isFavorite: true,
    createdAt: '2026-12-23T20:10:00.000Z',
    updatedAt: '2026-12-23T20:10:00.000Z',
  },
];
