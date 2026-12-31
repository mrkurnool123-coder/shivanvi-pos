import { useState, useEffect, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  GENERATED_IMAGES,
  HERO_METRICS,
  SOCIAL_CHANNELS,
  type JobRole,
  type PricingTier,
  type ResourceItem,
} from './data/platformData';
import { Navbar } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { ProductEcosystem } from './components/ProductEcosystem';
import { OutletShowcase } from './components/OutletShowcase';
import { RegionalSeoSection } from './components/RegionalSeoSection';
import { TrustAndResources } from './components/TrustAndResources';
import {
  PricingAndPayments,
  type BillingCycle,
  type CurrencyCode,
} from './components/PricingAndPayments';
import { CareersAndAbout } from './components/CareersAndAbout';
import { LeadGenerationForm } from './components/LeadGenerationForm';
import {
  PaymentCheckoutModal,
  CareerApplyModal,
  ResourceReaderModal,
} from './components/InteractiveModals';
import { EmployeePortalPage } from './components/portal/EmployeePortalPage';

const METRIC_ACCENTS = [
  'text-cobalt-700 border-cobalt-600',
  'text-teal-700 border-teal-600',
  'text-navy-900 border-navy-800',
  'text-amber-700 border-amber-500',
];

export default function App() {
  const [demoModuleFocus, setDemoModuleFocus] = useState<string>('Full Hospitality Suite');
  const [checkoutSelection, setCheckoutSelection] = useState<{
    tier: PricingTier;
    billingCycle: BillingCycle;
    currency: CurrencyCode;
  } | null>(null);
  const [activeJobRole, setActiveJobRole] = useState<JobRole | null>(null);
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(null);
  const [showPortal, setShowPortal] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#employee-portal',
  );

  const openPortal = useCallback(() => {
    setShowPortal(true);
    window.history.replaceState(null, '', '#employee-portal');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const closePortal = useCallback(() => {
    setShowPortal(false);
    window.history.replaceState(null, '', '#top');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setShowPortal(window.location.hash === '#employee-portal');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const scrollToDemo = useCallback((moduleFocus?: string) => {
    if (moduleFocus) {
      setDemoModuleFocus(moduleFocus);
    }
    const target = document.getElementById('book-demo');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrlMeta = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.setAttribute('content', canonicalUrl);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCheckoutSelection(null);
        setActiveJobRole(null);
        setActiveResource(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (showPortal) {
    return <EmployeePortalPage onBackToSite={closePortal} />;
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        onBookDemo={() => scrollToDemo('Full Hospitality Suite')}
        onOpenPortal={openPortal}
      />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="hero-surface pt-10 pb-16 lg:pt-16 lg:pb-20 border-b border-blue-100/80">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-sm font-semibold text-teal-700 mb-4">
                  Shivanvi POS &amp; Hospitality Tech · Kurnool, Andhra Pradesh
                </p>

                <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-extrabold tracking-[-0.03em] text-navy-900 leading-[1.06] text-balance">
                  All-in-One Software Powering{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cobalt-700 via-cobalt-600 to-teal-600">
                    Table &amp; Outlet Growth
                  </span>
                </h1>

                <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Built for fine dining rooms, cafes, QSRs, bars, and multi-brand cloud kitchens. Run billing, KOT routing, Attendo payroll, GST invoicing, and Stepwise SOPs on one dependable enterprise platform.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToDemo('Full Hospitality Suite')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-cobalt-600 hover:from-cobalt-800 hover:to-cobalt-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cobalt-600"
                  >
                    Book a Free Demo
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href="#products"
                    className="inline-flex items-center justify-center px-2 py-3 text-sm font-semibold text-navy-900 border-b-2 border-amber-500 hover:text-cobalt-700 hover:border-cobalt-600 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Platform
                  </a>
                </div>

                <p className="mt-6 text-xs font-medium text-slate-600">
                  ISO 27001 Aligned · Offline-First LAN Sync · 24×7 Engineering Support
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-2xl overflow-hidden border border-blue-200/80 h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[450px] bg-navy-950">
                  <ResilientImage
                    src={GENERATED_IMAGES.hero}
                    alt="Shivanvi POS & Hospitality Tech live dual-screen bar and restaurant POS touchscreen displaying color-coded dining tables alongside thermal KOT printer, handheld waiter tablet, and contactless card reader"
                    fallbackLabel="Shivanvi Live Bar & Restaurant POS Terminal"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 px-6 py-5 text-white flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-amber-300">
                        Live Bar &amp; Restaurant POS · KOT Printer · Waiter Tablet
                      </p>
                      <p className="font-display text-base font-bold tracking-tight mt-0.5">
                        Zero-Lag Table Floor &amp; Kitchen Dispatch
                      </p>
                    </div>
                    <span className="font-mono-nums text-xs font-semibold text-teal-200">
                      99.98% Uptime
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Vibrant Proof Strip */}
            <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-5">
              {HERO_METRICS.map((metric, idx) => {
                const accent = METRIC_ACCENTS[idx % METRIC_ACCENTS.length];
                const [textColor, borderColor] = accent.split(' ');
                return (
                  <div
                    key={metric.label}
                    className={`bg-white/90 border border-slate-200/90 border-t-2 ${borderColor} rounded-xl px-5 py-5`}
                  >
                    <p className={`font-mono-nums text-2xl sm:text-3xl font-bold tracking-tight ${textColor}`}>
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 font-medium">
                      {metric.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. Product Ecosystem */}
        <ProductEcosystem onBookDemo={(module) => scrollToDemo(module)} />

        {/* 3. Outlet Types */}
        <OutletShowcase onBookDemo={(context) => scrollToDemo(context)} />

        {/* Regional SEO Showcase: AP & Telangana Bilingual Advantage */}
        <RegionalSeoSection onBookDemo={(context) => scrollToDemo(context)} />

        {/* 4. Trust Signals & Case Studies + 5. Resource Hub */}
        <TrustAndResources
          onOpenResource={(item) => setActiveResource(item)}
          onBookDemo={(context) => scrollToDemo(context)}
        />

        {/* 6. Pricing & Plans + 7. Payment Gateway */}
        <PricingAndPayments
          onSelectPlan={(tier, billingCycle, currency) =>
            setCheckoutSelection({ tier, billingCycle, currency })
          }
        />

        {/* 8. Careers & Hiring + 9. About Us */}
        <CareersAndAbout onApplyRole={(role) => setActiveJobRole(role)} />

        {/* 10. Lead Generation Form */}
        <LeadGenerationForm defaultModuleFocus={demoModuleFocus} />
      </main>

      {/* Quiet Enterprise Footer */}
      <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-4">
              <p className="font-display text-lg font-extrabold tracking-[-0.02em] text-white">
                Shivanvi POS &amp; Hospitality Tech
              </p>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-xs">
                Enterprise hospitality point-of-sale, workforce payroll, GST billing, and operational management systems engineered for global reliability.
              </p>
              <p className="mt-4 text-xs text-teal-300 font-mono-nums">
                Kurnool, Andhra Pradesh, India · Serving Metro &amp; Global Venues
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-blue-100">
                {SOCIAL_CHANNELS.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-300 transition-colors underline decoration-white/20 underline-offset-4"
                  >
                    {channel.name}
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#products" className="hover:text-white transition-colors">POS System</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Attendo Payroll</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Invoice GST Billing</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Stepwise SOPs</a></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">Outlets</h3>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#outlets" className="hover:text-white transition-colors">Fine Dining</a></li>
                <li><a href="#outlets" className="hover:text-white transition-colors">Cafes &amp; Bakeries</a></li>
                <li><a href="#outlets" className="hover:text-white transition-colors">QSR &amp; Bars</a></li>
                <li><a href="#outlets" className="hover:text-white transition-colors">Cloud Kitchens</a></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#company" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#careers" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#resources" className="hover:text-white transition-colors">Resource Hub</a></li>
                <li>
                  <button
                    type="button"
                    onClick={openPortal}
                    className="hover:text-amber-300 text-sky-300 font-medium transition-colors"
                  >
                    Employee Portal
                  </button>
                </li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing Plans</a></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#book-demo" className="hover:text-white transition-colors">Book a Free Demo</a></li>
                <li><a href="#payments" className="hover:text-white transition-colors">Payment Gateway</a></li>
                <li><a href="mailto:sales@shivanviglobal.com" className="hover:text-white transition-colors">sales@shivanviglobal.com</a></li>
                <li className="font-mono-nums text-slate-400">+91 8518 292 400</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Shivanvi POS &amp; Hospitality Tech. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Security &amp; Compliance</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <PaymentCheckoutModal
        selection={checkoutSelection}
        onClose={() => setCheckoutSelection(null)}
      />
      <CareerApplyModal
        role={activeJobRole}
        onClose={() => setActiveJobRole(null)}
      />
      <ResourceReaderModal
        item={activeResource}
        onClose={() => setActiveResource(null)}
        onBookDemo={(context) => scrollToDemo(context)}
      />
    </div>
  );
}
