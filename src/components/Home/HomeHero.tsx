"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import { getAllSongs } from '@/lib/songList';
import { getDifficultyColor } from '@/lib/utils';
import { SITE_TOOLS } from '@/data/tools-registry';
import { searchHomeCatalog } from '@/lib/homeShowcaseData';

export default function HomeHero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const allSongs = useMemo(() => getAllSongs(), []);

  const searchResults = useMemo(
    () => searchHomeCatalog(searchQuery, allSongs, SITE_TOOLS),
    [searchQuery, allSongs]
  );

  const hasResults = searchResults.tools.length > 0 || searchResults.songs.length > 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white pt-12 pb-12 sm:pt-16 sm:pb-16 border-b border-slate-200 dark:border-slate-800 transition-colors overflow-hidden"
    >
      {/* Subtle Ambient Background Glow */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_10%,_var(--tw-gradient-stops))] from-amber-500/25 via-blue-600/10 dark:via-purple-950 to-transparent" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Headline & Search */}
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-amber-600 dark:text-amber-300 shadow-2xs mb-5">
            <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span>{allSongs.length} Song Breakdowns &amp; Free Guitar Tools</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-slate-900 dark:text-white">
            Stop Memorizing Tabs.
            <span className="block mt-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 dark:from-amber-400 dark:via-orange-300 dark:to-yellow-200 bg-clip-text text-transparent">
              Start Understanding What You Play.
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Free interactive guitar tools, real-instrument mic practice, and song breakdowns that show you why great riffs work.
          </p>

          {/* Centered Search Input + Live Catalog Dropdown */}
          <div ref={searchContainerRef} className="relative max-w-xl mx-auto mt-8">
            <div className="relative flex items-center">
              <span
                className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 text-sm"
                aria-hidden="true"
              >
                🔍
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder={`Search ${allSongs.length} songs, artists, or tools (e.g. tuner)...`}
                aria-label="Search songs, artists, or guitar tools"
                className="w-full pl-11 pr-10 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 text-sm font-medium shadow-sm focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-white text-sm cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-left divide-y divide-slate-100 dark:divide-slate-800">
                {hasResults ? (
                  <>
                    {searchResults.tools.length > 0 && (
                      <div>
                        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Interactive Tools
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          {searchResults.tools.map((tool) => (
                            <Link
                              key={tool.id}
                              href={tool.href}
                              onClick={() => setIsSearchOpen(false)}
                              className="flex items-center justify-between px-4 py-2.5 hover:bg-amber-50/70 dark:hover:bg-slate-800/80 transition-colors group"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-3">
                                <span className="text-lg shrink-0">{tool.icon}</span>
                                <div className="truncate">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 truncate">
                                    {tool.shortTitle}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {tool.href}
                                  </p>
                                </div>
                              </div>
                              {tool.badge && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 shrink-0">
                                  {tool.badge}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.songs.length > 0 && (
                      <div>
                        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Song Breakdowns
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          {searchResults.songs.map((song) => {
                            const diffColor = getDifficultyColor(song.difficulty);
                            return (
                              <Link
                                key={song.slug}
                                href={`/lessons/songs/song-analysis/${song.slug}`}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center justify-between px-4 py-2.5 hover:bg-amber-50/70 dark:hover:bg-slate-800/80 transition-colors group"
                              >
                                <div className="truncate pr-3">
                                  <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 truncate">
                                    {song.title}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {song.artist} | <span className="font-mono">{song.key}</span>
                                  </p>
                                </div>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${diffColor}`}
                                >
                                  {song.difficulty}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching tools or songs for &ldquo;{searchQuery}&rdquo;.{' '}
                    <Link
                      href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                    >
                      Search full site
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* 3 Quick-Try Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Try:</span>
              <Link
                href="/tuner"
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 text-slate-700 dark:text-slate-200 font-semibold transition-colors shadow-2xs"
              >
                🎸 Guitar Tuner
              </Link>
              <Link
                href="/lessons/songs/song-analysis/hotel-california"
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 text-slate-700 dark:text-slate-200 font-semibold transition-colors shadow-2xs"
              >
                Hotel California
              </Link>
              <Link
                href="/lessons/songs/song-analysis/wish-you-were-here"
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 text-slate-700 dark:text-slate-200 font-semibold transition-colors shadow-2xs"
              >
                Wish You Were Here
              </Link>
            </div>
          </div>
        </div>

        {/* 3 "Choose Your Journey" Doors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto mt-10 text-left">
          {/* Door 1: Master a Song */}
          <div className="flex flex-col justify-between bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl" aria-hidden="true">
                  🎵
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  Learn Songs
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white mb-1.5">
                Master a Song
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                Deconstruct {allSongs.length} iconic tracks with interactive tabs and clear harmonic insights.
              </p>
            </div>
            <Link
              href="/lessons/songs/song-analysis"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold text-center transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>Browse Songs</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Door 2: Practice With Your Guitar (Featured Live Entry) */}
          <div className="flex flex-col justify-between bg-white dark:bg-slate-900/90 border-2 border-amber-500/60 dark:border-amber-500/50 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl" aria-hidden="true">
                  🎤
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Play Live
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white mb-1.5">
                Practice With Your Guitar
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                Tune up and read real sheet music on your guitar with live microphone pitch detection.
              </p>
            </div>
            <div className="space-y-2">
              <Link
                href="/sight-reading"
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black text-center shadow-sm transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Start Practicing</span>
                <span aria-hidden="true">→</span>
              </Link>
              <div className="text-center">
                <Link
                  href="/tuner"
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  Need to tune first? Open Guitar Tuner
                </Link>
              </div>
            </div>
          </div>

          {/* Door 3: Unlock Music Theory */}
          <div className="flex flex-col justify-between bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl" aria-hidden="true">
                  💡
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  Understand Why
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white mb-1.5">
                Unlock Music Theory
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                Skip dry textbook jargon. Learn CAGED, scales, and chord shapes visually on the neck.
              </p>
            </div>
            <Link
              href="/lessons/theory"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold text-center transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>Explore Theory</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
