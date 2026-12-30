import { useState, useEffect, type FormEvent } from 'react';
import { X, Lock, CheckCircle2, Play, Youtube } from 'lucide-react';
import type { JobRole, PricingTier, ResourceItem } from '../data/platformData';
import type { BillingCycle, CurrencyCode } from './PricingAndPayments';

interface CheckoutModalProps {
  selection: { tier: PricingTier; billingCycle: BillingCycle; currency: CurrencyCode } | null;
  onClose: () => void;
}

const PAYMENT_METHODS = [
  'UPI / QR Pay',
  'Credit / Debit Card',
  'Net Banking',
  'Corporate NEFT',
];

export function PaymentCheckoutModal({ selection, onClose }: CheckoutModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [outletSeats, setOutletSeats] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [intent, setIntent] = useState<{
    intentId: string;
    planName: string;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
    taxLabel: string;
    currency: CurrencyCode;
    outletSeats: number;
    billingCycle: BillingCycle;
  } | null>(null);
  const [receipt, setReceipt] = useState<{ receiptId: string; totalAmount: number; currency: CurrencyCode; paymentMethod: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setIntent(null);
    setReceipt(null);
    setError('');
    setOutletSeats(1);
  }, [selection]);

  if (!selection) return null;

  const formatAmount = (val: number, cur: CurrencyCode) =>
    cur === 'INR' ? `₹${val.toLocaleString('en-IN')}` : `$${val.toLocaleString('en-US')}`;

  const handleCreateIntent = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selection.tier.id,
          billingCycle: selection.billingCycle,
          currency: selection.currency,
          outletSeats,
          customerEmail,
          businessName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not initialize payment preview.');
        return;
      }
      setIntent(data);
    } catch {
      setError('Unable to reach checkout server.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!intent) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intentId: intent.intentId, paymentMethod }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Verification failed.');
        return;
      }
      setReceipt({
        receiptId: data.receiptId,
        totalAmount: data.totalAmount,
        currency: data.currency,
        paymentMethod: data.paymentMethod,
      });
    } catch {
      setError('Unable to verify payment preview.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-cobalt-700 mb-1">
              SHIVANVI PAY · Secure Preview Checkout
            </p>
            <h3 id="checkout-modal-title" className="font-display text-xl font-bold text-navy-900">
              {selection.tier.name} ({selection.billingCycle === 'annual' ? 'Annual' : 'Monthly'})
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={onClose}
            className="w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-slate-500 hover:text-navy-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {receipt ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
            <h4 className="font-display text-xl font-bold text-navy-900">
              Preview Invoice Verified
            </h4>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Sandbox settlement completed via {receipt.paymentMethod}. No live card or bank account was charged.
            </p>
            <div className="mt-5 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Invoice Reference</span>
                <span className="font-mono-nums font-semibold text-navy-900">{receipt.receiptId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Verified Total</span>
                <span className="font-mono-nums font-semibold text-navy-900">
                  {formatAmount(receipt.totalAmount, receipt.currency)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-cobalt-700 rounded-md transition-colors"
            >
              Done
            </button>
          </div>
        ) : !intent ? (
          <form onSubmit={handleCreateIntent} className="mt-5 space-y-4">
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2.5">
              Totals and applicable GST are calculated on our server. This interactive preview does not collect live card numbers.
            </p>

            <div>
              <label htmlFor="pay-business" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hospitality Brand / Legal Name *
              </label>
              <input
                id="pay-business"
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Veranda Dining Pvt. Ltd."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
              />
            </div>

            <div>
              <label htmlFor="pay-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Billing Email *
              </label>
              <input
                id="pay-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="finance@verandadining.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
              />
            </div>

            <div>
              <label htmlFor="pay-seats" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Outlet Licenses (1–50)
              </label>
              <input
                id="pay-seats"
                type="number"
                min={1}
                max={50}
                value={outletSeats}
                onChange={(e) => setOutletSeats(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full px-3.5 py-2.5 text-sm font-mono-nums border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
              />
            </div>

            {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-cobalt-700 hover:bg-cobalt-800 disabled:bg-slate-400 rounded-md transition-colors"
            >
              {loading ? 'Calculating Invoice...' : 'Continue to Payment Options'}
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>
                  {intent.planName} × {intent.outletSeats} outlet{intent.outletSeats > 1 ? 's' : ''}
                </span>
                <span className="font-mono-nums text-navy-900">
                  {formatAmount(intent.subtotal, intent.currency)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{intent.taxLabel}</span>
                <span className="font-mono-nums text-navy-900">
                  {formatAmount(intent.taxAmount, intent.currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-navy-900">
                <span>Total Due</span>
                <span className="font-mono-nums">
                  {formatAmount(intent.totalAmount, intent.currency)}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Select Payment Method</p>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-3 py-2.5 text-xs font-semibold rounded-md border text-left transition-colors ${
                      paymentMethod === method
                        ? 'border-cobalt-700 bg-blue-50 text-navy-900'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIntent(null)}
                className="px-4 py-3 text-sm font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmPayment}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-navy-900 hover:bg-cobalt-700 disabled:bg-slate-400 rounded-md transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                {loading ? 'Verifying...' : `Simulate Payment (${formatAmount(intent.totalAmount, intent.currency)})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface CareerModalProps {
  role: JobRole | null;
  onClose: () => void;
}

export function CareerApplyModal({ role, onClose }: CareerModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [experienceYears, setExperienceYears] = useState('3–5 years');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    setSubmittedRef(null);
    setError('');
  }, [role]);

  if (!role) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId: role.id,
          roleTitle: role.title,
          department: role.department,
          fullName,
          email,
          phone,
          city,
          experienceYears,
          portfolioUrl,
          coverNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Please check your application details.');
        return;
      }
      setSubmittedRef(data.referenceId);
    } catch {
      setError('Unable to submit application right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="career-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-cobalt-700 mb-1">
              {role.department} · {role.location}
            </p>
            <h3 id="career-modal-title" className="font-display text-xl font-bold text-navy-900">
              {role.title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close application modal"
            onClick={onClose}
            className="w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-slate-500 hover:text-navy-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedRef ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
            <h4 className="font-display text-xl font-bold text-navy-900">Application Received</h4>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Our talent team will review your profile for {role.title} and respond within 3 business days.
            </p>
            <p className="mt-4 font-mono-nums text-xs font-semibold text-navy-900 bg-slate-100 inline-block px-3.5 py-2 rounded-md">
              Ref: {submittedRef}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-navy-900 rounded-md hover:bg-cobalt-700"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="job-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="job-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                />
              </div>
              <div>
                <label htmlFor="job-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  id="job-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="job-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  id="job-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                />
              </div>
              <div>
                <label htmlFor="job-city" className="block text-xs font-semibold text-slate-700 mb-1">
                  Current City *
                </label>
                <input
                  id="job-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="job-exp" className="block text-xs font-semibold text-slate-700 mb-1">
                  Experience
                </label>
                <select
                  id="job-exp"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                >
                  <option>1–2 years</option>
                  <option>3–5 years</option>
                  <option>6–9 years</option>
                  <option>10+ years</option>
                </select>
              </div>
              <div>
                <label htmlFor="job-portfolio" className="block text-xs font-semibold text-slate-700 mb-1">
                  LinkedIn / Portfolio URL
                </label>
                <input
                  id="job-portfolio"
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="job-note" className="block text-xs font-semibold text-slate-700 mb-1">
                {role.isMarketingPriority ? 'Territory, Campaign Highlights & Notice Period' : 'Brief Background & Impact'}
              </label>
              <textarea
                id="job-note"
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder={
                  role.isMarketingPriority
                    ? 'Share regions covered, key SaaS/F&B growth wins, and availability...'
                    : 'Highlight relevant systems shipped or operational outcomes...'
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cobalt-700 resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-cobalt-700 hover:bg-cobalt-800 disabled:bg-slate-400 rounded-md transition-colors"
            >
              {loading ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface ResourceModalProps {
  item: ResourceItem | null;
  onClose: () => void;
  onBookDemo: (context: string) => void;
}

export function ResourceReaderModal({ item, onClose, onBookDemo }: ResourceModalProps) {
  if (!item) return null;

  const isVideo = item.category === 'Video Tutorials';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-cobalt-700 mb-1">
              {item.category} · {item.durationOrRead}
            </p>
            <h3 id="resource-modal-title" className="font-display text-2xl font-bold text-navy-900 leading-tight">
              {item.title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close resource modal"
            onClick={onClose}
            className="w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-slate-500 hover:text-navy-900 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {isVideo ? (
            <>
              <div className="sapphire-surface rounded-xl p-8 text-center text-white border border-navy-800">
                <div className="w-14 h-14 rounded-full bg-rose-600 flex items-center justify-center mx-auto mb-4">
                  <Play className="w-6 h-6 ml-0.5 text-white" />
                </div>
                <p className="font-display text-lg font-bold">SHIVANVI Academy Video Session</p>
                <p className="text-xs text-blue-100 mt-1.5 flex items-center justify-center gap-1.5">
                  <Youtube className="w-4 h-4 text-rose-300" />
                  Structured walkthrough preview · {item.durationOrRead}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-500 mb-3">
                  Session Chapters
                </h4>
                <ul className="divide-y divide-slate-100 border-y border-slate-200">
                  {item.chapters?.map((chapter) => (
                    <li key={chapter} className="py-3 text-sm text-slate-700 font-mono-nums">
                      {chapter}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              {item.bodyParagraphs?.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-navy-900"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookDemo(`Walkthrough: ${item.title}`);
            }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-cobalt-700 hover:bg-cobalt-800 rounded-md transition-colors"
          >
            Request Live Demo on This Topic
          </button>
        </div>
      </div>
    </div>
  );
}
