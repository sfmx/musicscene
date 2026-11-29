import type { SongListItem } from '@/lib/songList';
import type { ToolDefinition } from '@/data/tools-registry';

export interface TabTheoryChord {
  name: string;
  frets: [number, number, number, number, number, number];
  tab: string;
  numeral: string;
  role: string;
  insight: string;
}

export interface TabTheoryDemo {
  slug: string;
  title: string;
  artist: string;
  keySignature: string;
  summary: string;
  chords: TabTheoryChord[];
}

export interface CuratedHomeSong {
  slug: string;
  title: string;
  artist: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  keySignature: string;
  hook: string;
}

export interface HeroSearchResult {
  tools: ToolDefinition[];
  songs: SongListItem[];
}

export interface HomePageChapter {
  id: string;
  number: string;
  label: string;
  nextLabel?: string;
}

export const HOME_PAGE_CHAPTERS: HomePageChapter[] = [
  {
    id: 'hero',
    number: '01',
    label: 'Start Here',
    nextLabel: 'See Why Tabs Leave You Stuck',
  },
  {
    id: 'how-it-works',
    number: '02',
    label: 'Tab vs. Theory',
    nextLabel: 'Pick Up Your Guitar & Play',
  },
  {
    id: 'interactive-tools',
    number: '03',
    label: 'Practice Gym',
    nextLabel: 'Start With an Iconic Song',
  },
  {
    id: 'song-spotlight',
    number: '04',
    label: 'Song Breakdowns',
    nextLabel: 'Grab the Free Cheat Sheet',
  },
  {
    id: 'takeaway',
    number: '05',
    label: 'Free Cheat Sheet',
  },
];

/**
 * Compute clamped next/previous chapter index for homepage deck navigation.
 */
export function getAdjacentChapterIndex(
  currentIndex: number,
  direction: 'next' | 'prev',
  total: number
): number {
  if (total <= 0) return 0;
  const clampedCurrent = Math.max(0, Math.min(total - 1, currentIndex));
  if (direction === 'next') {
    return Math.min(total - 1, clampedCurrent + 1);
  }
  return Math.max(0, clampedCurrent - 1);
}

export const TAB_VS_THEORY_DEMOS: TabTheoryDemo[] = [
  {
    slug: 'hotel-california',
    title: 'Hotel California',
    artist: 'Eagles',
    keySignature: 'B minor',
    summary: 'Two key borrowings create a chromatic staircase underneath an eerie Spanish cadence.',
    chords: [
      {
        name: 'Bm',
        frets: [-1, 2, 4, 4, 3, 2],
        tab: 'x-2-4-4-3-2',
        numeral: 'i',
        role: 'Home Base',
        insight: 'Sets the moody B minor atmosphere.',
      },
      {
        name: 'F#',
        frets: [2, 4, 4, 3, 2, 2],
        tab: '2-4-4-3-2-2',
        numeral: 'V',
        role: 'Harmonic Minor Borrow',
        insight: 'Borrowed from B Harmonic Minor: the sharp A# note creates that haunting Spanish pull.',
      },
      {
        name: 'A',
        frets: [-1, 0, 2, 2, 2, 0],
        tab: 'x-0-2-2-2-0',
        numeral: 'bVII',
        role: 'Chromatic Descent',
        insight: 'Drops the inner voice smoothly from B to A# to A, building hypnotic momentum.',
      },
      {
        name: 'E',
        frets: [0, 2, 2, 1, 0, 0],
        tab: '0-2-2-1-0-0',
        numeral: 'IV',
        role: 'Dorian Lift',
        insight: 'A major IV chord borrowed from B Dorian keeps the descending staircase alive.',
      },
    ],
  },
  {
    slug: 'dont-look-back-in-anger',
    title: "Don't Look Back in Anger",
    artist: 'Oasis',
    keySignature: 'C Major',
    summary: 'Classic Beatles-style chord borrowing turns a bright major chorus into pure nostalgia.',
    chords: [
      {
        name: 'C',
        frets: [-1, 3, 2, 0, 1, 0],
        tab: 'x-3-2-0-1-0',
        numeral: 'I',
        role: 'Home Base',
        insight: 'Open, triumphant C major anthem foundation.',
      },
      {
        name: 'G',
        frets: [3, 2, 0, 0, 0, 3],
        tab: '3-2-0-0-0-3',
        numeral: 'V',
        role: 'Classic Lift',
        insight: 'Establishes familiar pop stability before the harmonic twist.',
      },
      {
        name: 'E7',
        frets: [0, 2, 0, 1, 0, 0],
        tab: '0-2-0-1-0-0',
        numeral: 'V/vi',
        role: 'Secondary Dominant',
        insight: 'Steals G# to pull dramatically toward A minor, giving the chorus emotional lift.',
      },
      {
        name: 'Fm',
        frets: [1, 3, 3, 1, 1, 1],
        tab: '1-3-3-1-1-1',
        numeral: 'iv',
        role: 'Borrowed Minor iv',
        insight: 'The classic Beatles trick: borrowing Fm from C minor creates a bittersweet ache.',
      },
    ],
  },
  {
    slug: 'back-in-black',
    title: 'Back in Black',
    artist: 'AC/DC',
    keySignature: 'E Major',
    summary: 'Open power chords leave out the 3rd so major drive and minor blues licks lock together.',
    chords: [
      {
        name: 'E5',
        frets: [0, 2, 2, -1, -1, -1],
        tab: '0-2-2-x-x-x',
        numeral: 'I5',
        role: 'Power Root',
        insight: 'Raw open low E anchor with zero third so major and minor blues riffs both fit.',
      },
      {
        name: 'D5',
        frets: [-1, -1, 0, 2, 3, -1],
        tab: 'x-x-0-2-3-x',
        numeral: 'bVII5',
        role: 'Mixolydian Swagger',
        insight: 'The flat-VII chord drops a whole step for instant arena-rock punch.',
      },
      {
        name: 'A5',
        frets: [-1, 0, 2, 2, -1, -1],
        tab: 'x-0-2-2-x-x',
        numeral: 'IV5',
        role: 'Rock Resolution',
        insight: 'Classic bVII to IV rock cadence setting up the signature blues turnaround.',
      },
    ],
  },
];

export const CURATED_HOME_SONGS: CuratedHomeSong[] = [
  {
    slug: 'knockin-on-heavens-door',
    title: "Knockin' on Heaven's Door",
    artist: 'Bob Dylan',
    difficulty: 'Beginner',
    keySignature: 'G Major',
    hook: 'Alternating G-D-Am7 and G-D-C loop teaches effortless resolution.',
  },
  {
    slug: 'wonderwall',
    title: 'Wonderwall',
    artist: 'Oasis',
    difficulty: 'Beginner',
    keySignature: 'F# Minor',
    hook: 'Locked high pedal notes turn simple open grips into a shimmering anthem.',
  },
  {
    slug: 'wish-you-were-here',
    title: 'Wish You Were Here',
    artist: 'Pink Floyd',
    difficulty: 'Intermediate',
    keySignature: 'G Major',
    hook: 'Anchored 3rd-fret shimmer over a classic open-string walking bassline.',
  },
  {
    slug: 'back-in-black',
    title: 'Back in Black',
    artist: 'AC/DC',
    difficulty: 'Intermediate',
    keySignature: 'E Major',
    hook: 'Flat-VII to IV cadence delivers pure arena-rock drive.',
  },
  {
    slug: 'dont-look-back-in-anger',
    title: "Don't Look Back in Anger",
    artist: 'Oasis',
    difficulty: 'Intermediate',
    keySignature: 'C Major',
    hook: 'Secondary dominant E7 and borrowed minor Fm create stadium chills.',
  },
  {
    slug: 'hotel-california',
    title: 'Hotel California',
    artist: 'Eagles',
    difficulty: 'Advanced',
    keySignature: 'B minor',
    hook: 'Harmonic minor V chord drives the iconic descending bass staircase.',
  },
];

/**
 * Search both registered interactive/reference tools and the song catalog for homepage live search.
 */
export function searchHomeCatalog(
  query: string,
  songs: SongListItem[],
  tools: ToolDefinition[]
): HeroSearchResult {
  const q = query.toLowerCase().trim();
  if (!q) {
    return { tools: [], songs: [] };
  }

  const matchedTools = tools
    .filter((tool) => {
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.shortTitle.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        (tool.badge ? tool.badge.toLowerCase().includes(q) : false)
      );
    })
    .slice(0, 3);

  const matchedSongs = songs
    .filter((song) => {
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.key.toLowerCase().includes(q) ||
        song.genre.toLowerCase().includes(q) ||
        song.techniques.some((tech) => tech.toLowerCase().includes(q))
      );
    })
    .slice(0, 5);

  return { tools: matchedTools, songs: matchedSongs };
}
