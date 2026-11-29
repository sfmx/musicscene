import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Layout from '@/components/Layout';
import HomeHero from '@/components/Home/HomeHero';
import TabVsTheoryBridge from '@/components/Home/TabVsTheoryBridge';
import InteractiveToolsSection from '@/components/Home/InteractiveToolsSection';
import CuratedSongSpotlight from '@/components/Home/CuratedSongSpotlight';
import NewsletterSignup from '@/components/Revenue/NewsletterSignup';

export const metadata: Metadata = {
  title: 'MusicScene | Stop Memorizing Tabs. Start Understanding Music.',
  description:
    'Bridge the gap between guitar tabs and music theory. Free online guitar tuner, real-instrument mic sight-reading trainer, 250+ iconic song breakdowns, and free fretboard cheat sheet.',
  openGraph: {
    title: 'MusicScene | Stop Memorizing Tabs. Start Understanding Music.',
    description:
      'Bridge the gap between guitar tabs and music theory. 250+ song breakdowns, online guitar tuner, mic sight-reading trainer, and free cheat sheet.',
    url: 'https://musicscene.com.au',
    siteName: 'MusicScene',
    images: [
      {
        url: 'https://musicscene.com.au/images/og-default.png',
        width: 1200,
        height: 630,
        alt: 'MusicScene Guitar Learning Platform',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MusicScene | Stop Memorizing Tabs. Start Understanding Music.',
    description:
      '250+ song breakdowns, online guitar tuner, real-instrument sight-reading trainer, and free cheat sheet.',
    images: ['https://musicscene.com.au/images/og-default.png'],
  },
};

export default function HomePage() {
  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 transition-colors">
        {/* 1. Focused Hero + Live Catalog Search + 3 Journey Doors */}
        <HomeHero />

        {/* 2. Interactive Tab vs. Theory Bridge ("The Aha Moment") */}
        <TabVsTheoryBridge />

        {/* 3. Flagship Interactive Practice Gym (Tuner, Sight-Reading, Note Hunt, Circle of Fifths) */}
        <InteractiveToolsSection />

        {/* 4. Curated Song Spotlight */}
        <CuratedSongSpotlight />

        {/* 5. Free Takeaway & Weekly Digest */}
        <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Left Card: Free 3-Page Fretboard Cheat Sheet */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="inline-block text-[11px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-3">
                    Free Desk Reference
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                    Grab the Free 3-Page Fretboard Cheat Sheet
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Keep our high-resolution fretboard map, interval shapes, and CAGED chord patterns right on your music stand. Instant PDF download, 100% free.
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    href="/downloads/fretboard-cheat-sheet"
                    className="w-full py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm text-center shadow-sm transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>📄 Download Free Fretboard PDF</span>
                  </Link>
                  <div className="text-center">
                    <Link
                      href="/lessons/theory/cheat-sheets"
                      className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                    >
                      Or browse all printable theory cheat sheets →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Card: Weekly Digest Signup */}
              <div className="flex flex-col justify-center">
                <NewsletterSignup
                  variant="inline"
                  heading="Get 1 Song Secret Every Week"
                  subtext="Fresh song breakdowns, fretboard tips, and new tools delivered to your inbox."
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
