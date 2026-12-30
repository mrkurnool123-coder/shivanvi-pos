import { useState } from 'react';
import { Check, Lock, ShieldCheck, ArrowRight, CreditCard, QrCode, Landmark, ReceiptText } from 'lucide-react';
import { PRICING_TIERS, type PricingTier } from '../data/platformData';

export type BillingCycle = 'monthly' | 'annual';
export type CurrencyCode = 'INR' | 'USD';

interface PricingAndPaymentsProps {
  onSelectPlan: (tier: PricingTier, billingCycle: BillingCycle, currency: CurrencyCode) => void;
}

const PAYMENT_RAILS = [
  {
    icon: QrCode,
    title: 'UPI & QR Table Pay',
    detail: 'Guests scan a dynamic table-bound QR to split or settle directly from GPay, PhonePe, or Paytm with instant POS clearance.',
    tile: 'bg-teal-50 text-teal-700 border-teal-200',
    border: 'border-t-teal-600',
  },
  {
    icon: CreditCard,
    title: 'Visa, Mastercard & RuPay',
    detail: 'Unified EMV contactless terminals and encrypted online payment links with automated card batch reconciliation.',
    tile: 'bg-blue-50 text-cobalt-700 border-blue-200',
    border: 'border-t-cobalt-600',
  },
  {
    icon: Landmark,
    title: 'Net Banking & Corporate NEFT',
    detail: 'Collect catering deposits, banquet advances, and monthly B2B invoices with automated bank-reference matching.',
    tile: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'border-t-navy-900',
  },
  {
    icon: ReceiptText,
    title: 'T+0 / T+1 Settlement Ledger',
    detail: 'Track every gross swipe, MDR fee, GST component, and bank payout inside one auditable hospitality treasury report.',
    tile: 'bg-amber-50 text-amber-700 border-amber-200',
    border: 'border-t-amber-500',
  },
];

export function PricingAndPayments({ onSelectPlan }: PricingAndPaymentsProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  const formatRate = (tier: PricingTier) => {
    const base = currency === 'INR' ? tier.inrMonthly : tier.usdMonthly;
    const effective = billingCycle === 'annual' ? Math.round(base * 0.8) : base;
    return currency === 'INR'
      ? `₹${effective.toLocaleString('en-IN')}`
      : `$${effective.toLocaleString('en-US')}`;
  };

  return (
    <>
      {/* Pricing & Plans */}
      <section id="pricing" className="py-20 lg:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-teal-700 mb-3">
                Transparent Pricing
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
                Straightforward per-outlet plans with zero hidden commission charges.
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Every tier includes offline-ready POS billing, automated cloud backups, and GST-compliant invoicing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <div className="inline-flex items-center p-1 bg-blue-50 border border-blue-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    billingCycle === 'annual'
                      ? 'bg-cobalt-700 text-white'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>

              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    currency === 'INR'
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  INR ₹
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    currency === 'USD'
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  USD $
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier) => (
              <article
                key={tier.id}
                className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between border subtle-card-lift ${
                  tier.featured
                    ? 'sapphire-surface text-white border-cobalt-600'
                    : 'bg-white text-navy-900 border-slate-200 hover:border-cobalt-600/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold tracking-[-0.015em]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0">
                        Most Selected
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      tier.featured ? 'text-blue-100' : 'text-slate-600'
                    }`}
                  >
                    {tier.audience}
                  </p>

                  <div
                    className={`mt-7 pb-6 border-b ${
                      tier.featured ? 'border-white/15' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono-nums text-4xl font-bold tracking-tight">
                        {formatRate(tier)}
                      </span>
                      <span
                        className={`text-sm ${
                          tier.featured ? 'text-blue-200' : 'text-slate-500'
                        }`}
                      >
                        / outlet / mo
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs ${
                        tier.featured ? 'text-teal-200' : 'text-slate-500'
                      }`}
                    >
                      {billingCycle === 'annual' ? 'Billed annually · 20% discount applied' : 'Billed monthly · Cancel anytime'}
                      {currency === 'INR' ? ' · Excl. 18% GST' : ' · Export pricing'}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-3 text-sm leading-snug ${
                          tier.featured ? 'text-slate-100' : 'text-slate-700'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            tier.featured ? 'text-emerald-300' : 'text-teal-700'
                          }`}
                          strokeWidth={2.5}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(tier, billingCycle, currency)}
                  className={`mt-8 w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    tier.featured
                      ? 'bg-amber-400 hover:bg-amber-300 text-navy-950'
                      : 'bg-navy-900 hover:bg-cobalt-700 text-white'
                  }`}
                >
                  {tier.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Gateway */}
      <section id="payments" className="py-20 lg:py-24 section-tint-sky border-t border-blue-100/80">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-cobalt-700 mb-3">
                Payment Gateway Integration
              </p>
              <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.4rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.15] text-balance">
                Secure, instant online payments wired directly into your POS register.
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                SHIVANVI PAY unifies dine-in table QR payments, advance catering links, and subscription checkout without manual settlement matching at closing time.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-navy-900">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  PCI-DSS Level 1 Partner
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-cobalt-700" />
                  256-bit TLS Encryption
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(PRICING_TIERS[1], billingCycle, currency)}
                className="mt-8 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-teal-600 hover:from-cobalt-800 hover:to-teal-700 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Open Instant Checkout Preview
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="mt-2.5 text-xs text-slate-500">
                Interactive gateway preview — calculates server-verified pricing &amp; GST with zero real charges.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {PAYMENT_RAILS.map((rail) => {
                const Icon = rail.icon;
                return (
                  <div
                    key={rail.title}
                    className={`bg-white border border-slate-200 border-t-4 ${rail.border} rounded-xl p-6 subtle-card-lift`}
                  >
                    <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-4 ${rail.tile}`}>
                      <Icon className="w-5 h-5" strokeWidth={1.85} />
                    </div>
                    <h3 className="font-display text-base font-bold text-navy-900">
                      {rail.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {rail.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
