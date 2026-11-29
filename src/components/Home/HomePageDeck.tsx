"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { HOME_PAGE_CHAPTERS, getAdjacentChapterIndex } from '@/lib/homeShowcaseData';

interface HomePageDeckProps {
  children: React.ReactNode;
}

export default function HomePageDeck({ children }: HomePageDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const scrollToChapter = useCallback((index: number) => {
    const chapter = HOME_PAGE_CHAPTERS[index];
    if (!chapter) return;
    const el = document.getElementById(chapter.id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleStep = useCallback(
    (direction: 'next' | 'prev') => {
      if (direction === 'next' && activeIndex === HOME_PAGE_CHAPTERS.length - 1) {
        const footer = document.querySelector('footer');
        if (footer) {
          footer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      const nextIndex = getAdjacentChapterIndex(
        activeIndex,
        direction,
        HOME_PAGE_CHAPTERS.length
      );
      scrollToChapter(nextIndex);
    },
    [activeIndex, scrollToChapter]
  );

  // Scope page-snap scrolling and live header offset strictly while homepage is mounted
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('home-deck-scroll');

    const updateNavHeight = () => {
      const header = document.querySelector('header');
      const height = header ? Math.round(header.getBoundingClientRect().height) : 64;
      root.style.setProperty('--home-nav-height', `${height}px`);
    };

    updateNavHeight();

    const headerEl = document.querySelector('header');
    let resizeObserver: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateNavHeight);
      resizeObserver.observe(headerEl);
    }
    window.addEventListener('resize', updateNavHeight, { passive: true });

    // Track whichever chapter occupies the largest fraction of the viewport
    const ratios = new Map<string, number>();
    let intersectionObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            ratios.set(entry.target.id, entry.intersectionRatio);
          });

          let bestIndex = 0;
          let bestRatio = -1;
          HOME_PAGE_CHAPTERS.forEach((chapter, idx) => {
            const ratio = ratios.get(chapter.id) ?? 0;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestIndex = idx;
            }
          });

          if (bestRatio > 0) {
            setActiveIndex(bestIndex);
          }
        },
        { threshold: [0.35, 0.6] }
      );

      HOME_PAGE_CHAPTERS.forEach((chapter) => {
        const el = document.getElementById(chapter.id);
        if (el) {
          intersectionObserver?.observe(el);
        }
      });
    }

    return () => {
      root.classList.remove('home-deck-scroll');
      root.style.removeProperty('--home-nav-height');
      window.removeEventListener('resize', updateNavHeight);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  // Support PageDown / PageUp chapter turning when focus is outside form fields
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'PageDown' && event.key !== 'PageUp') return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      handleStep(event.key === 'PageDown' ? 'next' : 'prev');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStep]);

  const activeChapter = HOME_PAGE_CHAPTERS[activeIndex] ?? HOME_PAGE_CHAPTERS[0];

  return (
    <div className="relative bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {children}

      {/* Minimal Right-Edge Chapter Rail (Wide Desktop) */}
      <nav
        aria-label="Homepage chapter navigation"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2 p-2 rounded-full bg-white/85 dark:bg-slate-900/85 border border-slate-200/90 dark:border-slate-800/90 backdrop-blur-md shadow-lg"
      >
        <button
          type="button"
          onClick={() => handleStep('prev')}
          disabled={activeIndex === 0}
          aria-label="Previous chapter"
          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
            activeIndex === 0
              ? 'text-slate-300 dark:text-slate-700 cursor-default'
              : 'text-slate-600 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer'
          }`}
        >
          ↑
        </button>

        <span
          aria-hidden="true"
          className="text-[10px] font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400 select-none"
        >
          {activeChapter.number}
        </span>

        <div className="flex flex-col items-center gap-1.5 py-0.5">
          {HOME_PAGE_CHAPTERS.map((chapter, idx) => {
            const isActive = idx === activeIndex;
            const isHovered = hoveredId === chapter.id;

            return (
              <div key={chapter.id} className="relative flex items-center justify-center">
                {isHovered && (
                  <div className="absolute right-7 py-1 px-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-[11px] font-bold shadow-xl whitespace-nowrap pointer-events-none flex items-center gap-1.5">
                    <span className="font-mono text-amber-400 dark:text-amber-600">
                      {chapter.number}
                    </span>
                    <span>{chapter.label}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  onMouseEnter={() => setHoveredId(chapter.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  aria-label={`Go to page ${chapter.number}: ${chapter.label}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={`rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'h-6 w-1.5 bg-amber-500 shadow-xs shadow-amber-500/40'
                      : 'h-2 w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-amber-400 hover:h-3'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleStep('next')}
          aria-label="Next chapter"
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
        >
          ↓
        </button>
      </nav>
    </div>
  );
}
