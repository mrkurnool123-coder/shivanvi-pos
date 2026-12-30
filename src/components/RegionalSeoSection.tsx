import { useState } from 'react';
import { Languages, MapPin, ShieldCheck, Headphones, ChevronDown, ArrowRight } from 'lucide-react';

interface RegionalSeoSectionProps {
  onBookDemo: (context: string) => void;
}

const AP_CITIES = [
  'Kurnool (HQ)',
  'Vijayawada',
  'Visakhapatnam',
  'Tirupati',
  'Guntur',
  'Nellore',
  'Rajahmundry',
  'Kakinada',
  'Anantapur',
  'Kadapa',
  'Ongole',
];

const TS_CITIES = [
  'Hyderabad',
  'Secunderabad',
  'Warangal',
  'Nizamabad',
  'Karimnagar',
  'Khammam',
  'Mahbubnagar',
  'Nalgonda',
];

const REGIONAL_FAQS = [
  {
    q: 'Does Shivanvi POS support Telugu language billing and KOT printing?',
    a: 'Yes. Menu item labels, kitchen KOT slips, modifier instructions, and daily owner summary alerts can be displayed in English, Telugu (తెలుగు), or both side-by-side—ensuring error-free kitchen prep and smooth captain handoffs.',
  },
  {
    q: 'How does Shivanvi handle GST compliance for Andhra Pradesh & Telangana bars and restaurants?',
    a: 'Invoice automatically maps SAC 996331 and packaged HSN codes, splits CGST/SGST for intra-state AP and Telangana bills, handles IGST for corporate catering, and maintains separate bar liquor registers ready for monthly GSTR-1 and GSTR-3B reconciliation.',
  },
  {
    q: 'Do you provide local on-site installation and Telugu phone support?',
    a: 'Yes. From our Kurnool HQ, our 40–50 specialists run on-site setup, thermal printer pairing, staff orientation, and 24×7 phone/WhatsApp support in Telugu, English, and Hindi across Kurnool, Hyderabad, Vijayawada, Visakhapatnam, Tirupati, Warangal, and nearby districts.',
  },
  {
    q: 'Will restaurant and bar billing continue during power or internet cuts?',
    a: 'Yes. Shivanvi POS operates on an offline-first local LAN architecture. Floor captains keep punching orders and firing KOT tickets immediately; bills sync automatically to cloud GST ledgers once connectivity resumes.',
  },
  {
    q: 'Can we migrate existing menus and liquor stock sheets quickly?',
    a: 'Our onboarding team imports existing Excel sheets, legacy PC billing exports, and peg-level bar inventories within 24 hours, followed by a parallel test shift before peak-hour go-live.',
  },
];

export function RegionalSeoSection({ onBookDemo }: RegionalSeoSectionProps) {
  const [previewLang, setPreviewLang] = useState<'en' | 'te'>('te');
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <section
      id="ap-telangana"
      aria-labelledby="regional-seo-heading"
      className="py-20 lg:py-28 bg-white border-t border-blue-100/80"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative & Regional Value */}
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-teal-700 mb-3">
              Andhra Pradesh &amp; Telangana Regional Advantage
            </p>
            <h2
              id="regional-seo-heading"
              className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance"
            >
              Global hospitality POS standards, tailored for Telugu merchants.
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Whether you operate a flagship bar &amp; restaurant in Kurnool, a high-volume biryani dining hall in Hyderabad, a family QSR in Vijayawada, or a coastal cafe in Visakhapatnam, Shivanvi pairs international software engineering with fluent Telugu usability and local on-site support.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4">
                <Languages className="w-5 h-5 text-cobalt-700 mb-2.5" strokeWidth={1.85} />
                <h3 className="font-display text-sm font-bold text-navy-900">
                  Telugu + English UI
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Bilingual menus, kitchen KOT slips, and daily WhatsApp/SMS closing digests.
                </p>
              </div>
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4">
                <ShieldCheck className="w-5 h-5 text-amber-700 mb-2.5" strokeWidth={1.85} />
                <h3 className="font-display text-sm font-bold text-navy-900">
                  AP &amp; TS GST Ready
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Auto CGST/SGST splits, HSN/SAC tags, and excise-ready liquor bar registers.
                </p>
              </div>
              <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-4">
                <Headphones className="w-5 h-5 text-teal-700 mb-2.5" strokeWidth={1.85} />
                <h3 className="font-display text-sm font-bold text-navy-900">
                  Local Telugu Support
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  On-site deployment and 24×7 regional phone help direct from Kurnool HQ.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
              <div>
                <p className="text-xs font-semibold text-navy-900 flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-cobalt-700" />
                  Andhra Pradesh Coverage
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {AP_CITIES.join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-navy-900 flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  Telangana Coverage
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {TS_CITIES.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive Bilingual KOT & GST Preview */}
          <div className="lg:col-span-6 space-y-6">
            <div className="sapphire-surface text-white rounded-2xl p-6 sm:p-7 border border-navy-800">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
                <div>
                  <p className="text-xs font-semibold text-amber-300">
                    Interactive Regional Kitchen &amp; Bill Preview
                  </p>
                  <p className="font-display text-base font-bold text-white mt-0.5">
                    Toggle between English &amp; Telugu live
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Preview bill language"
                  className="inline-flex items-center p-1 bg-white/10 rounded-lg border border-white/15"
                >
                  <button
                    role="tab"
                    type="button"
                    aria-selected={previewLang === 'en'}
                    onClick={() => setPreviewLang('en')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewLang === 'en' ? 'bg-amber-400 text-navy-950' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                  <button
                    role="tab"
                    type="button"
                    aria-selected={previewLang === 'te'}
                    onClick={() => setPreviewLang('te')}
                    className={`font-telugu px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewLang === 'te' ? 'bg-amber-400 text-navy-950' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    తెలుగు
                  </button>
                </div>
              </div>

              <div className="mt-5 bg-white text-slate-900 rounded-xl p-5 font-telugu">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <p className="font-display font-bold text-navy-900 text-sm">
                      {previewLang === 'te'
                        ? 'రాయలసీమ స్పైస్ హౌస్ & బార్ · కర్నూలు'
                        : 'Rayalaseema Spice House & Bar · Kurnool'}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono-nums mt-0.5">
                      {previewLang === 'te' ? 'టేబుల్: T08 · KOT-214 · GSTIN: 37XXXXX' : 'Table: T08 · KOT-214 · GSTIN: 37XXXXX'}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-teal-700">
                    {previewLang === 'te' ? 'కిచెన్‌కు పంపబడింది' : 'Sent to Kitchen'}
                  </span>
                </div>

                <ul className="divide-y divide-slate-100 text-sm my-3">
                  <li className="py-2 flex justify-between gap-2">
                    <span>
                      {previewLang === 'te' ? 'హైదరాబాదీ దమ్ బిర్యానీ × 2' : 'Hyderabadi Dum Biryani × 2'}
                    </span>
                    <span className="font-mono-nums font-semibold">₹760</span>
                  </li>
                  <li className="py-2 flex justify-between gap-2">
                    <span>
                      {previewLang === 'te' ? 'నాటు కోడి ఫ్రై (స్పైసీ) × 1' : 'Natu Kodi Fry (Spicy) × 1'}
                    </span>
                    <span className="font-mono-nums font-semibold">₹440</span>
                  </li>
                  <li className="py-2 flex justify-between gap-2">
                    <span>
                      {previewLang === 'te' ? 'లైమ్ సోడా (సాల్ట్ & స్వీట్) × 2' : 'Fresh Lime Soda (Mix) × 2'}
                    </span>
                    <span className="font-mono-nums font-semibold">₹180</span>
                  </li>
                </ul>

                <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>{previewLang === 'te' ? 'CGST (2.5%) + SGST (2.5% · AP/TS)' : 'CGST (2.5%) + SGST (2.5% · AP/TS)'}</span>
                    <span className="font-mono-nums">₹69</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-navy-900 pt-1">
                    <span>{previewLang === 'te' ? 'మొత్తం చెల్లించాల్సింది' : 'Net Payable Total'}</span>
                    <span className="font-mono-nums text-cobalt-700">₹1,449</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-blue-100">
                  Works on thermal 80mm KOT printers &amp; waiter Android handhelds
                </p>
                <button
                  type="button"
                  onClick={() => onBookDemo('Telugu + English POS & AP/TS GST Demo')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
                >
                  Book Telugu Demo
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Regional FAQ Accordion aligned with JSON-LD FAQPage */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6">
              <h3 className="font-display text-base font-bold text-navy-900 mb-3">
                Common Questions from AP &amp; Telangana Operators
              </h3>
              <div className="divide-y divide-slate-200">
                {REGIONAL_FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="py-3">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full text-left flex items-center justify-between gap-3 text-sm font-semibold text-navy-900 hover:text-cobalt-700 transition-colors"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${
                            isOpen ? 'rotate-180 text-cobalt-700' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
