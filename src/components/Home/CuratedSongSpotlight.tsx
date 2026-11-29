"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { getAllSongs } from '@/lib/songList';
import { getDifficultyColor } from '@/lib/utils';
import { CURATED_HOME_SONGS } from '@/lib/homeShowcaseData';

type SpotlightFilter = 'all' | 'beginner' | 'inter-adv';

export default function CuratedSongSpotlight() {
  const [filter, setFilter] = useState<SpotlightFilter>('all');
  const totalSongCount = useMemo(() => getAllSongs().length, []);

  const visibleSongs = useMemo(() => {
    if (filter === 'beginner') {
      return CURATED_HOME_SONGS.filter((song) => song.difficulty === 'Beginner');
    }
    if (filter === 'inter-adv') {
      return CURATED_HOME_SONGS.filter((song) => song.difficulty !== 'Beginner');
    }
    return CURATED_HOME_SONGS;
  }, [filter]);

  return (
    <section
      id="song-spotlight"
      className="py-16 sm:py-20 bg-white dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full mb-3">
              Curated Song Breakdowns
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Start With an Iconic Song
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl">
              Six hand-picked breakdowns showing how classic riffs and chords work together.
            </p>
          </div>

          <Link
            href="/lessons/songs/song-analysis"
            className="text-sm font-bold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap inline-flex items-center gap-1 self-start md:self-end"
          >
            <span>Browse All {totalSongCount} Songs</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Simple 3-Button Level Filter */}
        <div className="flex flex-wrap items-center gap-2 mb-8" role="group" aria-label="Filter spotlight songs by difficulty">
          {[
            { id: 'all', label: 'All' },
            { id: 'beginner', label: 'Beginner' },
            { id: 'inter-adv', label: 'Intermediate & Advanced' },
          ].map((btn) => {
            const isActive = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id as SpotlightFilter)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Clean 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleSongs.map((song) => {
            const diffColor = getDifficultyColor(song.difficulty);
            return (
              <Link
                key={song.slug}
                href={`/lessons/songs/song-analysis/${song.slug}`}
                className="flex flex-col justify-between bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-amber-500/60 hover:shadow-lg transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${diffColor}`}>
                      {song.difficulty}
                    </span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {song.keySignature}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {song.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                    {song.artist}
                  </p>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {song.hook}
                  </p>
                </div>

                <div className="text-xs font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <span>Open Breakdown</span>
                  <span aria-hidden="true">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
