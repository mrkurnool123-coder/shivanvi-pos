import { useState } from 'react';
import { ArrowRight, MapPin, Briefcase, CheckCircle2 } from 'lucide-react';
import { COMPANY_MILESTONES, GENERATED_IMAGES, JOB_ROLES, type JobRole } from '../data/platformData';
import { ResilientImage } from './ResilientImage';

interface CareersAndAboutProps {
  onApplyRole: (role: JobRole) => void;
}

const DEPARTMENTS: Array<'All Roles' | JobRole['department']> = [
  'All Roles',
  'Marketing & Sales',
  'Engineering',
  'Product',
  'Hospitality Success',
];

const MILESTONE_COLORS = [
  'text-cobalt-700 bg-blue-50 border-blue-200',
  'text-teal-700 bg-teal-50 border-teal-200',
  'text-amber-700 bg-amber-50 border-amber-200',
  'text-navy-900 bg-slate-100 border-slate-300',
];

export function CareersAndAbout({ onApplyRole }: CareersAndAboutProps) {
  const [department, setDepartment] = useState<'All Roles' | JobRole['department']>('All Roles');

  const visibleRoles =
    department === 'All Roles'
      ? JOB_ROLES
      : JOB_ROLES.filter((role) => role.department === department);

  return (
    <>
      {/* Careers & Hiring */}
      <section id="careers" className="py-20 lg:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-cobalt-700 mb-3">
                Careers &amp; Hiring
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
                Build mission-critical hospitality systems alongside engineers and operators.
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
                Headquartered in Kurnool, Andhra Pradesh, our focused team of 40–50 engineers, designers, and hospitality specialists ships software tested directly inside busy kitchens, bars, and multi-outlet chains.
              </p>
            </div>

            {/* Dedicated Application Instructions for Marketing Personnel */}
            <aside className="lg:col-span-5 sapphire-surface text-white border border-navy-800 rounded-2xl p-6 sm:p-7">
              <p className="text-sm font-bold text-amber-300 mb-2">
                Instructions for Marketing Personnel
              </p>
              <p className="text-sm text-blue-100 leading-relaxed">
                Regional marketers, growth leads, and territory executives are actively prioritized for expansion across Andhra Pradesh, Telangana, and 18 metro hubs.
              </p>
              <ol className="mt-4 space-y-2 text-xs text-slate-100 leading-relaxed list-decimal list-inside">
                <li>Select your preferred marketing role below and click Apply Now.</li>
                <li>Share a link to your campaign deck, LinkedIn, or territory growth metrics.</li>
                <li>Include your target city and notice period; direct interviews schedule within 72 hours.</li>
              </ol>
              <p className="mt-4 pt-3 border-t border-white/15 text-xs text-blue-100">
                Direct talent desk:{' '}
                <a
                  href="mailto:careers@shivanviglobal.com"
                  className="font-semibold text-amber-300 hover:underline"
                >
                  careers@shivanviglobal.com
                </a>
              </p>
            </aside>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-blue-50 border border-blue-100 rounded-lg mb-8 w-fit">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartment(dept)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  department === dept
                    ? 'bg-cobalt-700 text-white'
                    : 'text-slate-700 hover:text-cobalt-700'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {visibleRoles.map((role) => (
              <div
                key={role.id}
                className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                    <span
                      className={`font-semibold ${
                        role.department === 'Marketing & Sales'
                          ? 'text-amber-700'
                          : role.department === 'Engineering'
                            ? 'text-cobalt-700'
                            : 'text-teal-700'
                      }`}
                    >
                      {role.department}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {role.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      {role.experience}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    {role.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {role.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyRole(role)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-cobalt-700 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
                >
                  Apply Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us & Company */}
      <section id="company" className="py-20 lg:py-28 section-tint-warm border-t border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-teal-700 mb-3">
                About Shivanvi POS &amp; Hospitality Tech · Kurnool, Andhra Pradesh
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold tracking-[-0.025em] text-navy-900 leading-[1.12] text-balance">
                Built like financial infrastructure for an industry that never pauses.
              </h2>
              <p className="mt-5 text-base text-slate-600 leading-relaxed">
                Hospitality runs on razor-thin margins, peak-hour surges, and complex compliance. Based in Kurnool, Andhra Pradesh, Shivanvi POS &amp; Hospitality Tech gives restaurateurs, bar owners, and multi-brand operators software engineered with the reliability of global banking systems.
              </p>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Our elite team of 40–50 engineering, product, and hospitality deployment specialists supports outlets across South India, major metros, and international venues—delivering live POS reliability across every floor, bar, commissary, and payroll cycle.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 text-xs font-semibold text-navy-900">
                {[
                  'ISO 27001 Aligned Controls',
                  'PCI-DSS Level 1 Partner',
                  'GST Suvidha Compatible',
                  '24×7 Dedicated Support SLA',
                ].map((marker) => (
                  <div key={marker} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                    <span>{marker}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-blue-200/80 aspect-[16/10] bg-slate-900">
              <ResilientImage
                src={GENERATED_IMAGES.hq}
                alt="Shivanvi POS & Hospitality Tech hardware testing lab showing dual-screen touchscreen registers, live Kitchen Display System ticket monitor, thermal KOT printers, UPI QR stand, and mobile waiter tablets"
                fallbackLabel="Shivanvi POS & Hospitality Tech Hardware Lab"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COMPANY_MILESTONES.map((milestone, idx) => (
              <div key={milestone.year} className="space-y-3 bg-white border border-slate-200 rounded-xl p-5">
                <span
                  className={`inline-block font-mono-nums text-xs font-bold px-2.5 py-1 rounded border ${
                    MILESTONE_COLORS[idx % MILESTONE_COLORS.length]
                  }`}
                >
                  {milestone.year}
                </span>
                <h3 className="font-display text-lg font-bold text-navy-900">
                  {milestone.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {milestone.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
