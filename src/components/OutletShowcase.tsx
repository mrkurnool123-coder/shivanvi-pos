import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { OUTLET_FORMATS } from '../data/platformData';
import { ResilientImage } from './ResilientImage';

interface OutletShowcaseProps {
  onBookDemo: (context: string) => void;
}

export function OutletShowcase({ onBookDemo }: OutletShowcaseProps) {
  const [activeId, setActiveId] = useState(OUTLET_FORMATS[0].id);
  const current = OUTLET_FORMATS.find((item) => item.id === activeId) ?? OUTLET_FORMATS[0];

  return (
    <section id="outlets" className="py-20 lg:py-28 bg-white border-t border-blue-100/70">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-teal-700 mb-3">
              Engineered for Every Format
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
              Tailored workflows for the way your kitchen and floor actually operate.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Hospitality outlet formats"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-blue-50 border border-blue-100 rounded-lg self-start lg:self-auto"
          >
            {OUTLET_FORMATS.map((format) => {
              const isActive = format.id === activeId;
              return (
                <button
                  key={format.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveId(format.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-cobalt-700 to-cobalt-600 text-white'
                      : 'text-slate-700 hover:text-cobalt-700'
                  }`}
                >
                  {format.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-blue-200/80 min-h-[320px] lg:min-h-[440px]">
            <ResilientImage
              src={current.image}
              alt={current.imageAlt}
              fallbackLabel={`${current.label} Hospitality Environment`}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/92 via-navy-950/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
              <p className="font-mono-nums text-3xl sm:text-4xl font-bold tracking-tight text-amber-300">
                {current.metricValue}
              </p>
              <p className="text-sm text-slate-100 mt-1.5 max-w-md leading-snug">
                {current.metricLabel}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                <span className="text-cobalt-700 font-semibold">{current.label}</span>
                <span aria-hidden="true">·</span>
                <span>{current.recommendedModules.join(' / ')}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-navy-900 leading-tight text-balance">
                {current.headline}
              </h3>

              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                {current.description}
              </p>

              <ul className="mt-7 space-y-3.5 border-t border-slate-200 pt-6">
                {current.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                {current.workflowNote}
              </p>
              <button
                type="button"
                onClick={() => onBookDemo(`${current.label} Setup`)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-navy-900 to-cobalt-700 hover:from-cobalt-700 hover:to-cobalt-600 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Book {current.label} Demo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
