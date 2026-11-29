"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { strumChord } from '@/lib/guitarAudio';
import { TAB_VS_THEORY_DEMOS } from '@/lib/homeShowcaseData';

export default function TabVsTheoryBridge() {
  const [selectedSlug, setSelectedSlug] = useState(TAB_VS_THEORY_DEMOS[0].slug);
  const [viewMode, setViewMode] = useState<'raw' | 'theory'>('theory');
  const [activeChordIndex, setActiveChordIndex] = useState<number>(0);
  const [isPlayingProgression, setIsPlayingProgression] = useState(false);

  const timeoutsRef = useRef<number[]>([]);

  const clearPlaybackTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPlaybackTimers();
    };
  }, [clearPlaybackTimers]);

  const demo =
    TAB_VS_THEORY_DEMOS.find((d) => d.slug === selectedSlug) ?? TAB_VS_THEORY_DEMOS[0];

  const activeChord = demo.chords[activeChordIndex] ?? demo.chords[0];

  const handleSelectSong = (slug: string) => {
    clearPlaybackTimers();
    setIsPlayingProgression(false);
    setSelectedSlug(slug);
    setActiveChordIndex(0);
  };

  const handleChordClick = (index: number) => {
    clearPlaybackTimers();
    setIsPlayingProgression(false);
    setActiveChordIndex(index);
    const chord = demo.chords[index];
    if (chord) {
      strumChord([...chord.frets]);
    }
  };

  const handleTogglePlayProgression = () => {
    if (isPlayingProgression) {
      clearPlaybackTimers();
      setIsPlayingProgression(false);
      return;
    }

    clearPlaybackTimers();
    setIsPlayingProgression(true);

    demo.chords.forEach((chord, idx) => {
      const id = window.setTimeout(() => {
        setActiveChordIndex(idx);
        strumChord([...chord.frets]);
        if (idx === demo.chords.length - 1) {
          const endId = window.setTimeout(() => {
            setIsPlayingProgression(false);
          }, 950);
          timeoutsRef.current.push(endId);
        }
      }, idx * 950);
      timeoutsRef.current.push(id);
    });
  };

  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-20 bg-white dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="max-w-2xl mx-auto text-center mb-10">
          <span className="inline-block text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full mb-3">
            The MusicScene Difference
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Why Raw Tabs Leave You Stuck
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Click any chord to hear it live, then switch between raw tab numbers and MusicScene view.
          </p>
        </div>

        {/* Interactive Comparison Card */}
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-lg">
          {/* Top Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            {/* Song Switcher */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select demo song">
              {TAB_VS_THEORY_DEMOS.map((item) => {
                const isSelected = item.slug === demo.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => handleSelectSong(item.slug)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-2xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amber-500/50'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>

            {/* Raw Tab vs MusicScene View Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('raw')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'raw'
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Raw Tab
              </button>
              <button
                type="button"
                onClick={() => setViewMode('theory')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'theory'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                MusicScene View
              </button>
            </div>
          </div>

          {/* Song Context Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 py-4 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              {demo.title} <span className="font-normal text-slate-500 dark:text-slate-400">by {demo.artist}</span>
            </div>
            <div className="font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800">
              {viewMode === 'theory' ? `Key: ${demo.keySignature}` : 'Tuning: E Standard'}
            </div>
          </div>

          {/* Interactive Chords Grid */}
          <div
            className={`grid grid-cols-2 ${
              demo.chords.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
            } gap-3`}
          >
            {demo.chords.map((chord, idx) => {
              const isActive = idx === activeChordIndex;
              return (
                <button
                  key={`${demo.slug}-${chord.name}`}
                  type="button"
                  onClick={() => handleChordClick(idx)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                    viewMode === 'raw'
                      ? isActive
                        ? 'bg-white dark:bg-slate-800 border-slate-400 dark:border-slate-500 shadow-sm'
                        : 'bg-white/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      : isActive
                      ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
                  }`}
                >
                  {viewMode === 'raw' ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Bar {idx + 1}</span>
                        <span aria-hidden="true">🔊</span>
                      </div>
                      <div className="font-mono text-sm sm:text-base font-bold text-slate-700 dark:text-slate-300 tracking-tight py-2">
                        {chord.tab}
                      </div>
                      <div className="text-[11px] text-slate-400">Fret pattern only</div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-mono">
                          {chord.numeral}
                        </span>
                        <span className="text-xs text-amber-600 dark:text-amber-400" aria-hidden="true">
                          🔊
                        </span>
                      </div>
                      <div className="text-xl font-black text-slate-900 dark:text-white">
                        {chord.name}
                      </div>
                      <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 leading-snug">
                        {chord.role}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Insight Box */}
          {viewMode === 'raw' ? (
            <div className="mt-5 p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Raw tabs tell your fingers where to go, but not why it sounds good, so it is easy to forget next week.
            </div>
          ) : (
            <div className="mt-5 p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
              <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">
                {activeChord.name} ({activeChord.numeral} | {activeChord.role})
              </div>
              <p className="leading-relaxed">{activeChord.insight}</p>
            </div>
          )}

          {/* Bottom Play & Full Breakdown Row */}
          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTogglePlayProgression}
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>{isPlayingProgression ? '⏹ Stop Progression' : '▶ Play Progression'}</span>
            </button>

            <Link
              href={`/lessons/songs/song-analysis/${demo.slug}`}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 justify-center sm:justify-end"
            >
              <span>Open Full {demo.title} Breakdown</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
