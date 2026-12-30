import { useState, useEffect, type FormEvent } from 'react';
import { CheckCircle2, PhoneCall, Clock, ShieldCheck } from 'lucide-react';

interface LeadGenerationFormProps {
  defaultModuleFocus?: string;
}

const OUTLET_OPTIONS = [
  'Fine Dining',
  'Cafe & Bakery',
  'QSR & Fast Casual',
  'Bar & Lounge',
  'Cloud Kitchen',
  'Hotel & Multi-Outlet',
];

const OUTLET_COUNT_OPTIONS = ['1 Outlet', '2–5 Outlets', '6–15 Outlets', '16–50 Outlets', '50+ Enterprise'];

interface ConfirmationState {
  referenceId: string;
  fullName: string;
  city: string;
  outletType: string;
}

export function LeadGenerationForm({ defaultModuleFocus }: LeadGenerationFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [outletType, setOutletType] = useState('Fine Dining');
  const [outletCount, setOutletCount] = useState('1 Outlet');
  const [preferredLanguage, setPreferredLanguage] = useState('English + Telugu (తెలుగు)');
  const [moduleInterest, setModuleInterest] = useState(defaultModuleFocus || 'Full Hospitality Suite');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);

  useEffect(() => {
    if (defaultModuleFocus) {
      setModuleInterest(defaultModuleFocus);
    }
  }, [defaultModuleFocus]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/leads/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          city,
          outletType,
          outletCount,
          preferredLanguage,
          moduleInterest,
          notes,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error || 'Unable to submit demo request right now.');
        return;
      }

      setConfirmation({
        referenceId: data.referenceId,
        fullName: data.fullName,
        city: data.city,
        outletType: data.outletType,
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setCity('');
      setNotes('');
    } catch {
      setFormError('Network error while contacting server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="book-demo" className="py-20 lg:py-28 sapphire-surface text-white">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-amber-300 mb-3">
              Book a Free Demo
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-white leading-[1.12] text-balance">
              See your exact floor, menu, and GST setup live in 25 minutes.
            </h2>
            <p className="mt-4 text-base text-blue-100 leading-relaxed">
              Our hospitality solutions specialists prepare a tailored walkthrough matched to your outlet format, branch count, and payroll requirements—zero generic slides.
            </p>

            <dl className="mt-10 space-y-5 border-t border-white/15 pt-8 text-sm">
              <div className="flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <div>
                  <dt className="font-semibold text-white">Same-Day Response</dt>
                  <dd className="text-blue-100 mt-0.5">
                    Dedicated regional specialist contacts you within 2 business hours.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <ShieldCheck className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                <div>
                  <dt className="font-semibold text-white">Zero Migration Disruption</dt>
                  <dd className="text-blue-100 mt-0.5">
                    Includes menu import review and parallel shift rehearsal checklist.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <PhoneCall className="w-4 h-4 text-sky-300 mt-0.5 shrink-0" />
                <div>
                  <dt className="font-semibold text-white">Enterprise Advisory Desk · Kurnool HQ</dt>
                  <dd className="text-blue-100 mt-0.5 font-mono-nums">
                    +91 8518 292 400 · sales@shivanviglobal.com
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-6 sm:p-9 border border-blue-200/30">
            {confirmation ? (
              <div className="py-10 text-center max-w-md mx-auto">
                <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-navy-900">
                  Demo Request Confirmed
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Thank you, <strong className="text-navy-900">{confirmation.fullName}</strong>. Our{' '}
                  {confirmation.city} specialist has queued a tailored walkthrough for your{' '}
                  {confirmation.outletType} operation.
                </p>
                <p className="mt-5 font-mono-nums text-xs font-semibold text-cobalt-700 bg-blue-50 border border-blue-100 inline-block px-3.5 py-2 rounded-md">
                  Reference ID: {confirmation.referenceId}
                </p>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="px-5 py-2.5 text-sm font-semibold text-navy-900 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="demo-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="demo-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="demo-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      id="demo-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@brandhospitality.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="demo-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="demo-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="demo-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      City *
                    </label>
                    <input
                      id="demo-city"
                      type="text"
                      list="ap-ts-cities"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kurnool"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    />
                    <datalist id="ap-ts-cities">
                      <option value="Kurnool" />
                      <option value="Hyderabad" />
                      <option value="Vijayawada" />
                      <option value="Visakhapatnam" />
                      <option value="Tirupati" />
                      <option value="Guntur" />
                      <option value="Warangal" />
                      <option value="Nellore" />
                      <option value="Rajahmundry" />
                      <option value="Bengaluru" />
                      <option value="Chennai" />
                    </datalist>
                    {fieldErrors.city && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.city}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="demo-outlet-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Outlet Format *
                    </label>
                    <select
                      id="demo-outlet-type"
                      value={outletType}
                      onChange={(e) => setOutletType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    >
                      {OUTLET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="demo-outlet-count" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Number of Outlets
                    </label>
                    <select
                      id="demo-outlet-count"
                      value={outletCount}
                      onChange={(e) => setOutletCount(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    >
                      {OUTLET_COUNT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="demo-language" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Preferred Demo Language
                    </label>
                    <select
                      id="demo-language"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="font-telugu w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    >
                      <option value="English + Telugu (తెలుగు)">English + Telugu (తెలుగు)</option>
                      <option value="Telugu (తెలుగు)">Telugu (తెలుగు)</option>
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="demo-module" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Primary Interest
                    </label>
                    <input
                      id="demo-module"
                      type="text"
                      value={moduleInterest}
                      onChange={(e) => setModuleInterest(e.target.value)}
                      placeholder="Full Hospitality Suite (POS, Attendo, Invoice, Stepwise)"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="demo-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Details &amp; Current Challenges
                  </label>
                  <textarea
                    id="demo-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us about your current POS, payroll, or multi-branch reporting goals..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cobalt-600 focus:border-cobalt-600 resize-none"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-md">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 via-cobalt-600 to-teal-600 hover:from-cobalt-800 hover:to-teal-700 disabled:from-slate-400 disabled:to-slate-400 rounded-md transition-colors"
                >
                  {submitting ? 'Scheduling Demo Request...' : 'Schedule Free Demo'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
