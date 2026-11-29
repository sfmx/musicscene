import { describe, it, expect } from 'vitest';
import { getAllSongs } from '@/lib/songList';
import { SITE_TOOLS } from '@/data/tools-registry';
import {
  CURATED_HOME_SONGS,
  TAB_VS_THEORY_DEMOS,
  searchHomeCatalog,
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
  });
});
