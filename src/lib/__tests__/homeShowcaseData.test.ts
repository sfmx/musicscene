import { describe, it, expect } from 'vitest';
import { getAllSongs } from '@/lib/songList';
import { SITE_TOOLS } from '@/data/tools-registry';
import {
  CURATED_HOME_SONGS,
  TAB_VS_THEORY_DEMOS,
  HOME_PAGE_CHAPTERS,
  searchHomeCatalog,
  getAdjacentChapterIndex,
} from '../homeShowcaseData';

describe('homeShowcaseData', () => {
  const allSongs = getAllSongs();
  const slugSet = new Set(allSongs.map((s) => s.slug));

  it('verifies every CURATED_HOME_SONGS slug exists in getAllSongs()', () => {
    expect(CURATED_HOME_SONGS.length).toBe(6);
    for (const song of CURATED_HOME_SONGS) {
      expect(slugSet.has(song.slug)).toBe(true);
    }
  });

  it('verifies every TAB_VS_THEORY_DEMOS slug exists and has valid 6-string chords', () => {
    expect(TAB_VS_THEORY_DEMOS.length).toBe(3);
    for (const demo of TAB_VS_THEORY_DEMOS) {
      expect(slugSet.has(demo.slug)).toBe(true);
      expect(demo.chords.length).toBeGreaterThanOrEqual(3);
      for (const chord of demo.chords) {
        expect(chord.frets.length).toBe(6);
        expect(chord.tab.trim().length).toBeGreaterThan(0);
        expect(chord.numeral.trim().length).toBeGreaterThan(0);
        expect(chord.insight.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('matches Guitar Tuner tool with /tuner href when searching "tuner"', () => {
    const res = searchHomeCatalog('tuner', allSongs, SITE_TOOLS);
    expect(res.tools.length).toBeGreaterThan(0);
    expect(res.tools[0].href).toBe('/tuner');
  });

  it('matches Hotel California when searching "hotel"', () => {
    const res = searchHomeCatalog('hotel', allSongs, SITE_TOOLS);
    expect(res.songs.some((s) => s.slug === 'hotel-california')).toBe(true);
  });

  it('returns empty arrays for empty or whitespace query', () => {
    expect(searchHomeCatalog('', allSongs, SITE_TOOLS)).toEqual({ tools: [], songs: [] });
    expect(searchHomeCatalog('   ', allSongs, SITE_TOOLS)).toEqual({ tools: [], songs: [] });
  });

  it('contains zero em-dashes or en-dashes across showcase strings', () => {
    const forbidden = /[\u2014\u2013]/;
    for (const demo of TAB_VS_THEORY_DEMOS) {
      expect(demo.title).not.toMatch(forbidden);
      expect(demo.summary).not.toMatch(forbidden);
      for (const chord of demo.chords) {
        expect(chord.role).not.toMatch(forbidden);
        expect(chord.insight).not.toMatch(forbidden);
      }
    }
    for (const song of CURATED_HOME_SONGS) {
      expect(song.title).not.toMatch(forbidden);
      expect(song.hook).not.toMatch(forbidden);
    }
    for (const chapter of HOME_PAGE_CHAPTERS) {
      expect(chapter.label).not.toMatch(forbidden);
      if (chapter.nextLabel) {
        expect(chapter.nextLabel).not.toMatch(forbidden);
      }
    }
  });

  it('defines 5 ordered homepage chapters with unique IDs and sequential numbers', () => {
    expect(HOME_PAGE_CHAPTERS.map((c) => c.id)).toEqual([
      'hero',
      'how-it-works',
      'interactive-tools',
      'song-spotlight',
      'takeaway',
    ]);
    expect(HOME_PAGE_CHAPTERS.map((c) => c.number)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
    ]);
  });

  it('clamps chapter navigation in getAdjacentChapterIndex', () => {
    expect(getAdjacentChapterIndex(0, 'next', 5)).toBe(1);
    expect(getAdjacentChapterIndex(4, 'next', 5)).toBe(4);
    expect(getAdjacentChapterIndex(4, 'prev', 5)).toBe(3);
    expect(getAdjacentChapterIndex(0, 'prev', 5)).toBe(0);
    expect(getAdjacentChapterIndex(2, 'next', 0)).toBe(0);
  });
});
