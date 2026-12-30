import { useState } from 'react';
import { ArrowRight, Check, CheckSquare, Square, Printer, Users, FileText, UtensilsCrossed } from 'lucide-react';

interface ProductEcosystemProps {
  onBookDemo: (moduleFocus: string) => void;
}

type PosTab = 'tables' | 'kot' | 'billing';

interface TableNode {
  id: string;
  seats: number;
  status: 'Occupied' | 'Available' | 'Billing';
  amount: number;
  elapsed: string;
  items: number;
}

const INITIAL_TABLES: TableNode[] = [
  { id: 'T01', seats: 4, status: 'Occupied', amount: 3420, elapsed: '42m', items: 6 },
  { id: 'T02', seats: 2, status: 'Available', amount: 0, elapsed: 'Ready', items: 0 },
  { id: 'T03', seats: 6, status: 'Billing', amount: 8190, elapsed: '78m', items: 11 },
  { id: 'T04', seats: 4, status: 'Occupied', amount: 2680, elapsed: '25m', items: 4 },
  { id: 'T05', seats: 2, status: 'Occupied', amount: 1540, elapsed: '18m', items: 3 },
  { id: 'T06', seats: 8, status: 'Available', amount: 0, elapsed: 'Ready', items: 0 },
];

const INITIAL_KOTS = [
  { id: 'KOT-408', table: 'T01', station: 'Grill Pass', item: 'Charred Paneer Tikka × 2', elapsed: '04:12', fired: false },
  { id: 'KOT-409', table: 'T03', station: 'Bar Pass', item: 'Smoked Citrus Old Fashioned × 2', elapsed: '02:05', fired: true },
  { id: 'KOT-410', table: 'T04', station: 'Main Kitchen', item: 'Truffle Mushroom Risotto × 1', elapsed: '06:48', fired: false },
];

const INITIAL_SOPS = [
  { id: 'sop-1', task: 'Verify walk-in chiller temperature at 2°C – 4°C', shift: 'Opening · 08:00', done: true },
  { id: 'sop-2', task: 'Calibrate espresso grind yield & milk steamer pressure', shift: 'Opening · 08:15', done: true },
  { id: 'sop-3', task: 'Record closing cash float & terminal settlement batch', shift: 'Closing · 23:30', done: false },
];

export function ProductEcosystem({ onBookDemo }: ProductEcosystemProps) {
  const [posTab, setPosTab] = useState<PosTab>('tables');
  const [selectedTableId, setSelectedTableId] = useState<string>('T01');
  const [kots, setKots] = useState(INITIAL_KOTS);
  const [sops, setSops] = useState(INITIAL_SOPS);

  const selectedTable = INITIAL_TABLES.find((t) => t.id === selectedTableId) ?? INITIAL_TABLES[0];
  const taxableSubtotal = selectedTable.amount;
  const gstTax = Math.round(taxableSubtotal * 0.05);
  const billTotal = taxableSubtotal + gstTax;

  const toggleKotFired = (id: string) => {
    setKots((prev) => prev.map((k) => (k.id === id ? { ...k, fired: !k.fired } : k)));
  };

  const toggleSop = (id: string) => {
    setSops((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const completedCount = sops.filter((s) => s.done).length;
  const completionPercent = Math.round((completedCount / sops.length) * 100);

  return (
    <section id="products" className="py-20 lg:py-28 section-tint-sky">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-cobalt-700 mb-3">
            Product Ecosystem
          </p>
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
            Four integrated platforms running every shift from kitchen pass to balance sheet.
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Replace fragmented billing PCs, spreadsheets, and paper checklists with one unified hospitality operating system.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 01. POS System — Featured Wide Bento */}
          <article className="lg:col-span-8 bg-white border border-blue-200/80 border-t-4 border-t-cobalt-600 rounded-xl p-6 sm:p-8 flex flex-col justify-between subtle-card-lift">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <span className="font-mono-nums text-cobalt-700 font-semibold">01.</span>
                    <span>Core Billing &amp; Floor Control</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-navy-900">
                    SHIVANVI POS System
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
                    Multi-zone table management, instant course-wise KOT routing, offline local LAN resilience, and real-time aggregator consolidation.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="POS interactive preview"
                  className="inline-flex items-center gap-1 p-1 bg-blue-50 border border-blue-100 rounded-lg shrink-0"
                >
                  {(
                    [
                      { id: 'tables', label: 'Table Map' },
                      { id: 'kot', label: 'KOT Queue' },
                      { id: 'billing', label: 'Bill Split' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={posTab === tab.id}
                      onClick={() => setPosTab(tab.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        posTab === tab.id
                          ? 'bg-cobalt-700 text-white'
                          : 'text-slate-700 hover:text-cobalt-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive POS Workspace Canvas */}
              <div className="sapphire-surface text-white rounded-xl p-5 border border-navy-800 min-h-[260px] flex flex-col justify-between">
                {posTab === 'tables' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200 border-b border-white/15 pb-3 mb-4">
                      <span className="font-semibold text-white flex items-center gap-2">
                        <UtensilsCrossed className="w-3.5 h-3.5 text-amber-300" />
                        Main Dining Hall · Floor 1
                      </span>
                      <span className="font-mono-nums text-blue-200">
                        Select a table to inspect check
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                      {INITIAL_TABLES.map((table) => {
                        const isSelected = table.id === selectedTableId;
                        const stateStyle =
                          table.status === 'Available'
                            ? 'bg-teal-500/20 border-teal-400/50 text-teal-50'
                            : table.status === 'Billing'
                              ? 'bg-blue-500/25 border-blue-400/60 text-blue-50'
                              : 'bg-amber-500/20 border-amber-400/50 text-amber-50';

                        return (
                          <button
                            key={table.id}
                            type="button"
                            onClick={() => setSelectedTableId(table.id)}
                            className={`text-left p-3 rounded-lg border transition-colors ${
                              isSelected
                                ? 'bg-cobalt-600 border-white text-white'
                                : `${stateStyle} hover:border-white/60`
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono-nums text-sm font-bold">{table.id}</span>
                              <span className="text-[11px] opacity-90">{table.seats} seats</span>
                            </div>
                            <div className="mt-2 flex items-baseline justify-between text-xs">
                              <span className="font-medium">{table.status}</span>
                              <span className="font-mono-nums font-semibold">
                                {table.amount > 0 ? `₹${table.amount.toLocaleString('en-IN')}` : 'Open'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-xs text-slate-200">
                      <span>
                        Selected: <strong className="text-white">{selectedTable.id}</strong> · {selectedTable.items} items · Elapsed {selectedTable.elapsed}
                      </span>
                      <span className="font-mono-nums text-amber-300 font-semibold">
                        Check Total: ₹{selectedTable.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </>
                )}

                {posTab === 'kot' && (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-200 border-b border-white/15 pb-3 mb-4">
                      <span className="font-semibold text-white flex items-center gap-2">
                        <Printer className="w-3.5 h-3.5 text-teal-300" />
                        Multi-Station KOT Dispatch
                      </span>
                      <span className="font-mono-nums text-blue-200">
                        {kots.filter((k) => !k.fired).length} pending · {kots.filter((k) => k.fired).length} fired
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {kots.map((kot) => (
                        <div
                          key={kot.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-white/10 border border-white/15"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs text-blue-100">
                              <span className="font-mono-nums text-white font-semibold">{kot.id}</span>
                              <span aria-hidden="true">·</span>
                              <span>Table {kot.table}</span>
                              <span aria-hidden="true">·</span>
                              <span>{kot.station}</span>
                            </div>
                            <p className="text-sm font-semibold text-white mt-0.5">{kot.item}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono-nums text-xs text-amber-200">{kot.elapsed}</span>
                            <button
                              type="button"
                              onClick={() => toggleKotFired(kot.id)}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                                kot.fired
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-500 hover:bg-amber-600 text-navy-950'
                              }`}
                            >
                              {kot.fired ? 'Dispatched' : 'Fire to Pass'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {posTab === 'billing' && (
                  <>
                    <div className="flex items-center justify-between text-xs text-slate-200 border-b border-white/15 pb-3 mb-4">
                      <span className="font-semibold text-white">Live Guest Settlement Preview · {selectedTable.id}</span>
                      <span className="font-mono-nums text-teal-300">GSTIN-Verified Format</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-6 items-center my-auto">
                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between text-slate-200">
                          <span>Food &amp; Beverage Subtotal</span>
                          <span className="font-mono-nums text-white">₹{taxableSubtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-slate-200">
                          <span>CGST (2.5%) + SGST (2.5%)</span>
                          <span className="font-mono-nums text-white">₹{gstTax.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between pt-2.5 border-t border-white/20 font-bold text-base text-white">
                          <span>Net Payable</span>
                          <span className="font-mono-nums text-amber-300">₹{billTotal.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      <div className="bg-white/10 border border-white/20 rounded-lg p-4 text-xs text-slate-100 space-y-1.5">
                        <p className="text-teal-300 font-semibold">Split-by-Guest Ready</p>
                        <p className="leading-relaxed">
                          Divide evenly across <span className="font-mono-nums text-white font-semibold">{selectedTable.seats}</span> seats:{' '}
                          <strong className="font-mono-nums text-white">
                            ₹{Math.round(billTotal / selectedTable.seats).toLocaleString('en-IN')}
                          </strong>{' '}
                          per guest via UPI, QR Table Pay, or card terminal.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Offline-first desktop, Android POS, and iPad captain apps included
              </p>
              <button
                type="button"
                onClick={() => onBookDemo('POS System (Table Management & KOT)')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt-700 hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
              >
                Request POS Walkthrough
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 02. Attendo — Workforce & Payroll */}
          <article className="lg:col-span-4 bg-white border border-teal-200/80 border-t-4 border-t-teal-600 rounded-xl p-6 sm:p-8 flex flex-col justify-between subtle-card-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="font-mono-nums text-teal-700 font-semibold">02.</span>
                  <span>Workforce &amp; Payroll</span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-100">
                  <Users className="w-5 h-5" strokeWidth={1.85} />
                </div>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-navy-900">
                Attendo
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Biometric and geofenced shift tracking built for split restaurant rosters, overtime multipliers, tip pools, and statutory payroll payouts.
              </p>

              <div className="mt-6 bg-teal-50/70 border border-teal-100 rounded-lg p-4">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-navy-900">Today’s Shift Coverage</span>
                  <span className="font-mono-nums text-teal-700">148 / 152 (97%)</span>
                </div>
                <div className="h-2 w-full bg-teal-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-teal-600 to-emerald-600 rounded-full" style={{ width: '97%' }} />
                </div>
              </div>

              <div className="mt-5 divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Split-Shift Overtime</span>
                  <span className="font-mono-nums font-semibold text-navy-900">Auto-calculated</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">PF / ESI &amp; Bank Sheet</span>
                  <span className="font-mono-nums font-semibold text-emerald-700">Export Ready</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Payroll Accuracy</span>
                  <span className="font-mono-nums font-semibold text-teal-700">99.6%</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookDemo('Attendo (Payroll & Attendance)')}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 self-start"
            >
              See Attendo Payroll
              <ArrowRight className="w-4 h-4" />
            </button>
          </article>

          {/* 03. Invoice — GST Billing */}
          <article className="lg:col-span-5 bg-white border border-amber-200/80 border-t-4 border-t-amber-500 rounded-xl p-6 sm:p-8 flex flex-col justify-between subtle-card-lift">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="font-mono-nums text-amber-700 font-semibold">03.</span>
                  <span>Tax &amp; Accounting</span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                  <FileText className="w-5 h-5" strokeWidth={1.85} />
                </div>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-navy-900">
                Invoice (GST Billing)
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                Automated GST-compliant tax invoicing for dine-in, catering B2B contracts, liquor excise segregation, and aggregator commission reconciliations.
              </p>

              <div className="mt-6 bg-amber-50/50 border border-amber-200/70 rounded-lg p-4 space-y-3 text-xs">
                <div className="flex justify-between font-semibold text-slate-600 pb-2 border-b border-amber-200/60">
                  <span>Monthly Return Bucket</span>
                  <span>Reconciled Total</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span>B2C Dining &amp; Takeaway (SAC 996331)</span>
                  <span className="font-mono-nums font-semibold">₹18,42,600</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span>Corporate Catering B2B (e-Invoice)</span>
                  <span className="font-mono-nums font-semibold">₹4,15,000</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span>Input Tax Credit Matched</span>
                  <span className="font-mono-nums font-semibold text-emerald-700">₹1,28,440</span>
                </div>
                <div className="pt-2 flex h-2 rounded-full overflow-hidden gap-0.5">
                  <div className="bg-cobalt-600 w-[72%]" />
                  <div className="bg-amber-500 w-[18%]" />
                  <div className="bg-emerald-600 w-[10%]" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookDemo('Invoice (GST Billing & Compliance)')}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 self-start"
            >
              Explore GST Compliance
              <ArrowRight className="w-4 h-4" />
            </button>
          </article>

          {/* 04. Stepwise — Task Management */}
          <article className="lg:col-span-7 bg-white border border-blue-200/80 border-t-4 border-t-navy-900 rounded-xl p-6 sm:p-8 flex flex-col justify-between subtle-card-lift">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                    <span className="font-mono-nums text-navy-900 font-semibold">04.</span>
                    <span>Operations &amp; Audits</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-navy-900">
                    Stepwise Task Management
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
                    Standardize opening prep, hygiene inspections, vendor receipts, and closing cash handoffs across every branch with timestamped photo proof.
                  </p>
                </div>
                <span className="font-mono-nums text-xs font-bold text-cobalt-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-md shrink-0">
                  {completedCount} of {sops.length} Complete
                </span>
              </div>

              <div className="mt-5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cobalt-700 via-cobalt-600 to-teal-600 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>

              <div className="mt-5 space-y-2.5">
                {sops.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSop(item.id)}
                    className={`w-full text-left flex items-center justify-between gap-4 p-3.5 rounded-lg border transition-colors ${
                      item.done
                        ? 'border-teal-200 bg-teal-50/40'
                        : 'border-slate-200 hover:border-cobalt-600 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.done ? (
                        <CheckSquare className="w-4 h-4 text-teal-700 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-sm font-medium truncate ${
                          item.done ? 'text-slate-500 line-through' : 'text-navy-900'
                        }`}
                      >
                        {item.task}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-mono-nums whitespace-nowrap shrink-0 hidden sm:inline">
                      {item.shift}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Check className="w-4 h-4 text-teal-700" />
                <span>Exception alerts sent to regional supervisors automatically</span>
              </div>
              <button
                type="button"
                onClick={() => onBookDemo('Stepwise (Task Management & SOPs)')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-cobalt-700 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Stepwise SOPs
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
