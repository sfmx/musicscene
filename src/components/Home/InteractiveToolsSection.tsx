"use client";

import React from 'react';
import Link from 'next/link';

interface FlagshipToolCard {
  id: string;
  title: string;
  badge: string;
  badgeClass: string;
  icon: string;
  description: string;
  href: string;
  cta: string;
  buttonClass: string;
}

const FLAGSHIP_TOOLS: FlagshipToolCard[] = [
  {
    id: 'guitar-tuner',
    title: 'Guitar Tuner',
    badge: 'Mic & Audio Tones',
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    icon: '🎸',
    description:
      'Tune Standard, Drop D, DADGAD, and Open tunings with live microphone pitch detection or acoustic reference plucks.',
    href: '/tuner',
    cta: 'Open Guitar Tuner',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  {
    id: 'sight-reading',
    title: 'Real-Instrument Sight-Reading',
    badge: 'Live Mic Pitch Detection',
    badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    icon: '🎼',
    description:
      'See a note on the staff and play it on your real guitar. Build sight-reading streaks and share your score.',
    href: '/sight-reading',
    cta: 'Start Sight-Reading',
    buttonClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black',
  },
  {
    id: 'fretboard-trainer',
    title: 'Fretboard Note Hunt',
    badge: '60-Second Audio Game',
    badgeClass: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
    icon: '🎯',
    description:
      'Memorize every note across 15 frets with timed challenges, accuracy tracking, and instant Web Audio feedback.',
    href: '/fretboard-trainer',
    cta: 'Play Note Hunt',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white',
  },
  {
    id: 'circle-of-fifths',
    title: 'Circle of Fifths Studio',
    badge: 'Playable Chord Wheel',
    badgeClass: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
    icon: '🔄',
    description:
      'Click any key to hear its full diatonic chord family, explore relative minors, and audition borrowed chords.',
    href: '/circle-of-fifths',
    cta: 'Open Circle Studio',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white',
  },
];

const MORE_FREE_TOOLS = [
  { label: '🥁 Rhythm Trainer', href: '/rhythm-trainer' },
  { label: '⏱️ Metronome', href: '/metronome' },
  { label: '🎸 CAGED Visualizer', href: '/caged-system' },
  { label: '👂 Ear Trainer', href: '/ear-trainer' },
  { label: '📝 Notation Sandbox', href: '/notation-sandbox' },
  { label: '🎶 Progression Jammer', href: '/progression-player' },
];

export default function InteractiveToolsSection() {
  return (
    <section
      id="interactive-tools"
      className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-3 shadow-2xs">
            <span>Interactive Practice Gym</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Pick Up Your Guitar and Play
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Free browser-based tools with live microphone detection and acoustic audio playback.
          </p>
        </div>

        {/* 4 Flagship Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FLAGSHIP_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="bg-white dark:bg-slate-900/90 rounded-2xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${tool.badgeClass}`}>
                    {tool.badge}
                  </span>
                  <span className="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    {tool.icon}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {tool.title}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {tool.description}
                </p>
              </div>

              <Link
                href={tool.href}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm text-center transition-all shadow-sm inline-flex items-center justify-center gap-2 ${tool.buttonClass}`}
              >
                <span>{tool.cta}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          ))}
        </div>

        {/* Compact More Free Tools Pill Bar */}
        <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            More Free Tools
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {MORE_FREE_TOOLS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors shadow-2xs"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
