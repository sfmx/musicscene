"use client";

import React, { useEffect, useRef, useState } from 'react';

interface HomePageSlideProps {
  id: string;
  nextId?: string;
  nextLabel?: string;
  surfaceClassName: string;
  initialVisible?: boolean;
  children: React.ReactNode;
}

export default function HomePageSlide({
  id,
  nextId,
  nextLabel,
  surfaceClassName,
  initialVisible = false,
  children,
}: HomePageSlideProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(initialVisible);

  useEffect(() => {
    if (initialVisible) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [initialVisible]);

  const handleNextClick = () => {
    if (!nextId) return;
    const target = document.getElementById(nextId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`home-deck-slide relative flex flex-col justify-between overflow-x-clip border-b border-slate-200/80 dark:border-slate-800/80 transition-colors ${surfaceClassName}`}
    >
      <div
        className={`flex-1 flex flex-col justify-center py-6 sm:py-8 w-full transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100 ${
          isVisible
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-6 scale-[0.985]'
        }`}
      >
        {children}
      </div>

      {nextId && nextLabel && (
        <div className="pb-4 pt-1 flex justify-center shrink-0">
          <button
            type="button"
            onClick={handleNextClick}
            className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/90 hover:border-amber-500/60 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 shadow-2xs transition-all cursor-pointer backdrop-blur-xs"
          >
            <span>{nextLabel}</span>
            <span
              aria-hidden="true"
              className="inline-block animate-bounce text-amber-500 font-black"
            >
              ↓
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
