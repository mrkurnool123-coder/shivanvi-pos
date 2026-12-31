import { useState } from 'react';
import { Download, RotateCw, ShieldCheck, Printer } from 'lucide-react';
import type { EmployeeProfile } from './portalTypes';

interface DigitalIdCardProps {
  employee: EmployeeProfile;
  photoUrl: string | null;
}

function buildMatrix(seed: string, size = 13): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const grid: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const localR = r >= size - 4 ? r - (size - 4) : r;
        const localC = c >= size - 4 ? c - (size - 4) : c;
        const border = localR === 0 || localR === 3 || localC === 0 || localC === 3;
        row.push(border || (localR === 1 && localC === 1) || (localR === 2 && localC === 2));
      } else {
        h ^= (r * 31 + c * 17) & 0xff;
        h = Math.imul(h, 16777619);
        row.push((h >>> 0) % 2 === 0);
      }
    }
    grid.push(row);
  }
  return grid;
}

export function DigitalIdCard({ employee, photoUrl }: DigitalIdCardProps) {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [downloading, setDownloading] = useState(false);
  const seed = `${employee.employeeCode}-${employee.cardSignature || 'VERIFIED'}`;
  const matrix = buildMatrix(seed, 13);

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const width = 1016;
      const height = 638;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Sovereign sapphire-to-teal background
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#07152e');
      grad.addColorStop(0.58, '#0d2552');
      grad.addColorStop(1, '#093847');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural light wash
      const glow = ctx.createRadialGradient(width * 0.85, height * 0.15, 20, width * 0.85, height * 0.15, 420);
      glow.addColorStop(0, 'rgba(37, 99, 235, 0.35)');
      glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Top accent bar
      const bar = ctx.createLinearGradient(0, 0, width, 0);
      bar.addColorStop(0, '#2563eb');
      bar.addColorStop(0.55, '#0d9488');
      bar.addColorStop(1, '#f59e0b');
      ctx.fillStyle = bar;
      ctx.fillRect(0, 0, width, 12);

      // Brand header
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Shivanvi POS & Hospitality Tech', 52, 74);

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '600 18px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Official Digital Employee Identity Card · Kurnool HQ, AP', 52, 106);

      // Verified status block
      ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(width - 216, 48, 164, 44, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6ee7b7';
      ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VERIFIED', width - 134, 76);
      ctx.textAlign = 'left';

      // White inner card surface
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(44, 146, width - 88, 396, 18);
      ctx.fill();

      // Portrait frame
      const px = 80;
      const py = 186;
      const pw = 216;
      const ph = 264;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.clip();

      if (photoUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = photoUrl;
        });
        if (img.naturalWidth > 0) {
          const scale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
          const sw = pw / scale;
          const sh = ph / scale;
          const sx = (img.naturalWidth - sw) / 2;
          const sy = (img.naturalHeight - sh) / 2;
          ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
        } else {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px, py, pw, ph);
        }
      } else {
        ctx.fillStyle = '#0f2752';
        ctx.fillRect(px, py, pw, ph);
      }
      ctx.restore();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.stroke();

      // Employee Code under photo
      ctx.fillStyle = '#1d4ed8';
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(employee.employeeCode, px + pw / 2, py + ph + 44);
      ctx.textAlign = 'left';

      // Employee details
      const tx = 336;
      ctx.fillStyle = '#0b1e3f';
      ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(employee.fullName.slice(0, 28), tx, 232);

      ctx.fillStyle = '#0f766e';
      ctx.font = '700 24px "DM Sans", system-ui, sans-serif';
      ctx.fillText(employee.designation.slice(0, 34), tx, 268);

      // Divider
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx, 294, 410, 2);

      const drawField = (label: string, value: string, x: number, y: number) => {
        ctx.fillStyle = '#64748b';
        ctx.font = '600 15px "DM Sans", system-ui, sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
        ctx.fillText(value.slice(0, 26), x, y + 26);
      };

      drawField('Department', employee.department, tx, 332);
      drawField('Branch Location', employee.branchLocation, tx + 230, 332);
      drawField('Blood Group', employee.bloodGroup, tx, 404);
      drawField('Emergency Contact', employee.emergencyContact, tx + 230, 404);
      drawField('Issued On', employee.cardIssuedAt || '—', tx, 476);
      drawField('Valid Thru', employee.cardValidThru || '—', tx + 230, 476);

      // QR Matrix
      const qrSize = 156;
      const cell = Math.floor(qrSize / matrix.length);
      const qx = width - 44 - 36 - qrSize;
      const qy = 200;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(qx - 10, qy - 10, qrSize + 20, qrSize + 20, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0b1e3f';
      matrix.forEach((row, r) => {
        row.forEach((active, c) => {
          if (active) {
            ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
          }
        });
      });

      ctx.fillStyle = '#64748b';
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`SIG ${employee.cardSignature || 'VERIFIED'}`, qx + qrSize / 2, qy + qrSize + 34);
      ctx.textAlign = 'left';

      // Footer bar
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Identity Proof Verified: ' + `${employee.idProofType} (•••• ${employee.idLastFour})`, 52, 594);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fcd34d';
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillText('Helpline: +91 8518 292 400', width - 52, 594);
      ctx.textAlign = 'left';

      const link = document.createElement('a');
      link.download = `Shivanvi-ID-${employee.employeeCode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-blue-50 border border-blue-100 rounded-lg">
          <button
            type="button"
            onClick={() => setSide('front')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              side === 'front' ? 'bg-cobalt-700 text-white' : 'text-slate-700 hover:text-cobalt-700'
            }`}
          >
            Front View
          </button>
          <button
            type="button"
            onClick={() => setSide('back')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              side === 'back' ? 'bg-cobalt-700 text-white' : 'text-slate-700 hover:text-cobalt-700'
            }`}
          >
            Back View
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSide((prev) => (prev === 'front' ? 'back' : 'front'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Flip Card
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cobalt-700 to-teal-600 hover:from-cobalt-800 hover:to-teal-700 disabled:opacity-60 rounded-md transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Generating PNG...' : 'Download ID Card (PNG)'}
          </button>
        </div>
      </div>

      {/* Live Digital ID Card Preview */}
      <div className="max-w-2xl mx-auto">
        {side === 'front' ? (
          <div className="sapphire-surface rounded-2xl overflow-hidden border border-cobalt-600/50 text-white">
            <div className="h-2 w-full bg-gradient-to-r from-cobalt-600 via-teal-500 to-amber-400" />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight text-white">
                    Shivanvi POS &amp; Hospitality Tech
                  </p>
                  <p className="text-xs text-sky-200 mt-0.5">
                    Official Digital Employee Identity Card · Kurnool HQ, AP
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Staff
                </span>
              </div>

              <div className="bg-white text-slate-900 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-4 flex flex-col items-center">
                  <div className="w-28 h-32 rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-100">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={`${employee.fullName} official employee portrait`}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-navy-900 text-white font-display text-2xl font-bold">
                        {employee.fullName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <p className="font-mono-nums text-xs font-bold text-cobalt-700 mt-2.5">
                    {employee.employeeCode}
                  </p>
                </div>

                <div className="sm:col-span-5 space-y-2.5">
                  <div>
                    <h4 className="font-display text-xl font-extrabold text-navy-900 leading-tight">
                      {employee.fullName}
                    </h4>
                    <p className="text-sm font-semibold text-teal-700 mt-0.5">
                      {employee.designation}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <dt className="text-slate-500">Department</dt>
                      <dd className="font-semibold text-navy-900">{employee.department}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Branch</dt>
                      <dd className="font-semibold text-navy-900">{employee.branchLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Blood Group</dt>
                      <dd className="font-semibold text-navy-900">{employee.bloodGroup}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Valid Thru</dt>
                      <dd className="font-mono-nums font-semibold text-navy-900">{employee.cardValidThru || '—'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="sm:col-span-3 flex flex-col items-center">
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                    <svg
                      viewBox="0 0 13 13"
                      className="w-20 h-20 text-navy-900"
                      aria-label={`Verification code for ${employee.employeeCode}`}
                    >
                      {matrix.map((row, r) =>
                        row.map((cell, c) =>
                          cell ? (
                            <rect key={`${r}-${c}`} x={c} y={r} width={0.9} height={0.9} fill="currentColor" />
                          ) : null,
                        ),
                      )}
                    </svg>
                  </div>
                  <p className="font-mono-nums text-[10px] text-slate-500 mt-1.5">
                    {employee.cardSignature || 'VERIFIED'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span>
                  ID Proof Verified: {employee.idProofType} (•••• {employee.idLastFour})
                </span>
                <span className="font-mono-nums text-amber-300">
                  +91 8518 292 400
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="sapphire-surface rounded-2xl overflow-hidden border border-cobalt-600/50 text-white">
            <div className="h-2 w-full bg-gradient-to-r from-amber-400 via-teal-500 to-cobalt-600" />
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <p className="font-display text-lg font-bold">Employee Verification Terms</p>
                  <p className="text-xs text-sky-200 mt-0.5">
                    Issued by {employee.verifiedBy || 'HR Verification Desk · Kurnool HQ'}
                  </p>
                </div>
                <span className="font-mono-nums text-xs text-amber-300">{employee.employeeCode}</span>
              </div>

              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-white/10 rounded-lg p-3.5 border border-white/15">
                  <dt className="text-xs text-sky-200">Emergency Contact</dt>
                  <dd className="font-mono-nums font-bold text-white mt-0.5">{employee.emergencyContact}</dd>
                </div>
                <div className="bg-white/10 rounded-lg p-3.5 border border-white/15">
                  <dt className="text-xs text-sky-200">Date of Issue</dt>
                  <dd className="font-mono-nums font-bold text-white mt-0.5">{employee.cardIssuedAt || '—'}</dd>
                </div>
                <div className="bg-white/10 rounded-lg p-3.5 border border-white/15 sm:col-span-2">
                  <dt className="text-xs text-sky-200">Headquarters Address</dt>
                  <dd className="font-medium text-white mt-0.5">
                    Shivanvi POS &amp; Hospitality Tech · Kurnool, Andhra Pradesh, India · hr@shivanviglobal.com
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/15">
                This digital identity card remains the property of Shivanvi POS &amp; Hospitality Tech. If found or required for client-site hospitality verification, please call +91 8518 292 400.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
