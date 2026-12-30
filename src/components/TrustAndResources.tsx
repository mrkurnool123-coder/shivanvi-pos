import { useState } from 'react';
import { ArrowUpRight, Play, BookOpen, Youtube, Share2 } from 'lucide-react';
import { CASE_STUDIES, PARTNER_BRANDS, RESOURCES, SOCIAL_CHANNELS, type ResourceItem } from '../data/platformData';

interface TrustAndResourcesProps {
  onOpenResource: (item: ResourceItem) => void;
  onBookDemo: (context: string) => void;
}

const RESOURCE_FILTERS: Array<'All' | ResourceItem['category']> = [
  'All',
  'Demo Guides',
  'Educational Blogs',
  'Video Tutorials',
  'Help Center',
];

const CASE_STUDY_ACCENTS = [
  { metric: 'text-emerald-300', border: 'border-t-emerald-400' },
  { metric: 'text-amber-300', border: 'border-t-amber-400' },
  { metric: 'text-sky-300', border: 'border-t-sky-400' },
];

const CATEGORY_TEXT_COLORS: Record<ResourceItem['category'], string> = {
  'Demo Guides': 'text-cobalt-700',
  'Educational Blogs': 'text-amber-700',
  'Video Tutorials': 'text-rose-700',
  'Help Center': 'text-teal-700',
};

export function TrustAndResources({ onOpenResource, onBookDemo }: TrustAndResourcesProps) {
  const [filter, setFilter] = useState<'All' | ResourceItem['category']>('All');

  const visibleResources =
    filter === 'All' ? RESOURCES : RESOURCES.filter((item) => item.category === filter);

  return (
    <>
      {/* Trust Signals & Case Studies */}
      <section id="case-studies" className="py-20 lg:py-28 sapphire-surface text-white">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="pb-12 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <p className="text-sm font-semibold text-amber-300 whitespace-nowrap shrink-0">
              Trusted by hospitality leaders
            </p>
            <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
              {PARTNER_BRANDS.map((brand) => (
                <span
                  key={brand}
                  className="font-display text-base sm:text-lg font-bold tracking-tight text-blue-100/90 whitespace-nowrap"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-14 mb-12 max-w-2xl">
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-white leading-[1.12] text-balance">
              Measurable operational impact across fine dining rooms, cafes, and cloud kitchens.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CASE_STUDIES.map((cs, idx) => {
              const accent = CASE_STUDY_ACCENTS[idx % CASE_STUDY_ACCENTS.length];
              return (
                <article
                  key={cs.id}
                  className={`bg-white/6 backdrop-blur-sm border border-white/15 border-t-4 ${accent.border} rounded-xl p-6 sm:p-7 flex flex-col justify-between subtle-card-lift`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-300 mb-4">
                      <span className="font-semibold text-white">{cs.client}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cs.outlets}</span>
                    </div>

                    <p className={`font-mono-nums text-3xl font-bold tracking-tight ${accent.metric}`}>
                      {cs.headlineMetric}
                    </p>
                    <p className="text-xs text-blue-100 mt-1 mb-6">{cs.metricContext}</p>

                    <dl className="space-y-3 text-sm border-t border-white/12 pt-5">
                      <div>
                        <dt className="text-xs font-semibold text-slate-300">Before</dt>
                        <dd className="text-slate-100 mt-0.5 leading-relaxed">{cs.before}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-slate-300">Outcome</dt>
                        <dd className="text-white mt-0.5 leading-relaxed">{cs.outcome}</dd>
                      </div>
                    </dl>
                  </div>

                  <blockquote className="mt-6 pt-5 border-t border-white/12">
                    <p className="text-sm text-slate-100 leading-relaxed">“{cs.quote}”</p>
                    <footer className="mt-4">
                      <div className="text-sm font-semibold text-white">{cs.author}</div>
                      <div className="text-xs text-blue-200 mt-0.5">
                        {cs.role} · {cs.city}
                      </div>
                    </footer>
                  </blockquote>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Resource Hub */}
      <section id="resources" className="py-20 lg:py-28 section-tint-warm border-t border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cobalt-700 mb-3">
                Resource Hub &amp; Academy
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
                Operational playbooks, implementation guides, and video training.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start lg:self-auto">
              {RESOURCE_FILTERS.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === category
                      ? 'bg-cobalt-700 text-white'
                      : 'text-slate-600 hover:text-cobalt-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleResources.map((item) => {
              const isVideo = item.category === 'Video Tutorials';
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 hover:border-cobalt-600/50 rounded-xl p-6 flex flex-col justify-between subtle-card-lift"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                      <span className={`font-semibold ${CATEGORY_TEXT_COLORS[item.category]}`}>
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-nums">{item.durationOrRead}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-navy-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 truncate">{item.meta}</span>
                    <button
                      type="button"
                      onClick={() => onOpenResource(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt-700 hover:text-navy-900 whitespace-nowrap shrink-0"
                    >
                      {isVideo ? (
                        <>
                          <Play className="w-3.5 h-3.5" /> Watch Session
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-3.5 h-3.5" /> Read Guide
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Dedicated YouTube & Custom Demo Banner */}
          <div className="mt-8 sapphire-surface text-white border border-navy-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                <Youtube className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  SHIVANVI Academy YouTube Channel
                </h3>
                <p className="text-sm text-blue-100 mt-1 leading-relaxed">
                  Watch concise 8-minute setup videos covering floor maps, GST returns, kitchen KDS monitors, and biometric Attendo payroll onboarding.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenResource(RESOURCES[2])}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Preview Channel
              </button>
              <button
                type="button"
                onClick={() => onBookDemo('Live Architecture Walkthrough')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-navy-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Request Custom Demo
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Official Social Media Channels */}
          <div className="mt-10 pt-10 border-t border-slate-200/90">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4 text-cobalt-700" />
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Official Social Media &amp; Community Channels
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Follow live restaurant launches, product releases, and training schedules
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SOCIAL_CHANNELS.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white border border-slate-200 hover:border-cobalt-600 rounded-xl p-5 flex flex-col justify-between transition-colors group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold text-navy-900 group-hover:text-cobalt-700 transition-colors">
                        {channel.name}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-cobalt-700 transition-colors shrink-0" />
                    </div>
                    <p className="font-mono-nums text-xs text-teal-700 font-medium mt-0.5">
                      {channel.handle}
                    </p>
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                      {channel.purpose}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
