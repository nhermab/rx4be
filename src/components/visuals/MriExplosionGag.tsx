import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '../../types/journey';
import { gagImageUrl } from './useOptionalImage';

type Phase = 'slide' | 'pull' | 'boom' | 'report';

const DEBRIS: Array<{ dx: number; dy: number; rot: number; kind: 'skin' | 'hair' | 'tooth' | 'band' }> = [
  { dx: -180, dy: -150, rot: -320, kind: 'skin' },
  { dx: 60, dy: -190, rot: 260, kind: 'hair' },
  { dx: 120, dy: -60, rot: 400, kind: 'tooth' },
  { dx: -90, dy: -200, rot: -180, kind: 'tooth' },
  { dx: 150, dy: 40, rot: 300, kind: 'skin' },
  { dx: -240, dy: -40, rot: -500, kind: 'band' },
  { dx: 20, dy: -230, rot: 120, kind: 'skin' },
  { dx: -140, dy: 60, rot: -220, kind: 'hair' },
  { dx: 100, dy: -140, rot: 520, kind: 'tooth' },
];

const Debris: React.FC<{ kind: string }> = ({ kind }) => {
  switch (kind) {
    case 'hair':
      return <path d="M -8 0 Q -4 -10 0 -2 Q 4 -12 8 0 Z" fill="#3b2416" />;
    case 'tooth':
      return <path d="M -4 -5 Q 0 -7 4 -5 L 3 5 L 1 2 L -1 5 Z" fill="#fefce8" stroke="#a8a29e" strokeWidth="0.6" />;
    case 'band':
      return (
        <g>
          <rect x="-14" y="-4" width="28" height="8" rx="2" fill="#f8fafc" stroke="#0ea5e9" />
          <rect x="-8" y="-2" width="12" height="4" fill="#0f172a" opacity="0.6" />
        </g>
      );
    default:
      return <path d="M -7 -4 Q 0 -9 7 -3 Q 9 4 1 6 Q -8 6 -7 -4 Z" fill="#e9a283" stroke="#b45309" strokeWidth="0.6" />;
  }
};

export const MriExplosionGag: React.FC<{
  lang: Language;
  patientName: string;
  onRewind: () => void;
}> = ({ lang, patientName, onRewind }) => {
  const [phase, setPhase] = useState<Phase>('slide');
  const nl = lang === 'nl';

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase('pull'), 1600),
      window.setTimeout(() => setPhase('boom'), 3300),
      window.setTimeout(() => setPhase('report'), 5400),
    ];
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onRewind();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('keydown', onKey);
    };
  }, [onRewind]);

  const exploded = phase === 'boom' || phase === 'report';
  const pulling = phase === 'pull';

  return createPortal(
    <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className={`keep-dark relative w-full max-w-3xl rounded-2xl border-2 border-rose-500/60 bg-slate-950 overflow-hidden shadow-2xl ${phase === 'boom' ? 'mri-screen-shake' : ''}`}>
        <svg viewBox="0 0 640 360" className="w-full h-auto block">
          <defs>
            <linearGradient id="mriWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="mriHousing" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="40%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <radialGradient id="mriHot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="40%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mriBlast" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="35%" stopColor="#fde047" />
              <stop offset="70%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#b91c1c" />
            </radialGradient>
          </defs>

          {/* Room */}
          <rect width="640" height="360" fill="url(#mriWall)" />
          <rect y="300" width="640" height="60" fill="#0b1220" />
          <text x="24" y="36" fill="#f43f5e" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono, monospace">
            ⚠ ZONE IV · 3 TESLA · ALWAYS ON
          </text>
          <text x="24" y="54" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
            {nl ? 'Bijwerking: "lichte magnetische aantrekking"' : 'Side effect: "mild magnetic attraction"'}
          </text>

          {/* Table */}
          <rect x="40" y="238" width="560" height="12" rx="4" fill="#475569" />
          <rect x="120" y="250" width="16" height="50" fill="#334155" />

          {/* Patient (slides into the bore) */}
          <g className="mri-slide">
            {/* legs + gown */}
            <rect x="60" y="212" width="150" height="26" rx="12" fill="#38bdf8" />
            <ellipse cx="62" cy="214" rx="8" ry="12" fill="#e9a283" />
            <rect x="200" y="204" width="100" height="34" rx="14" fill="#0ea5e9" />
            {/* arm */}
            <rect x="214" y="200" width="70" height="10" rx="5" fill="#e9a283" />
            {/* neck */}
            <rect x="296" y="212" width="12" height="16" fill="#e9a283" />
            {/* Head */}
            {!exploded && (
              <g className={pulling ? 'mri-head-swell' : ''}>
                <g className={pulling ? 'mri-head-shake' : ''}>
                  <circle cx="322" cy="214" r="22" fill="#e9a283" stroke="#b45309" strokeWidth="1.5" />
                  <path d="M 304 202 Q 314 188 332 194 Q 342 198 344 210" fill="#3b2416" />
                  {/* nose pointing up */}
                  <path d="M 330 194 Q 338 186 340 196" fill="#e9a283" stroke="#b45309" strokeWidth="1.2" />
                  {/* eye */}
                  <ellipse cx="327" cy="204" rx="5" ry={pulling ? 6 : 3.5} fill="#fff" stroke="#1c1917" strokeWidth="0.8" />
                  <circle cx="328" cy="204" r={pulling ? 1.2 : 1.8} fill="#1c1917" />
                  {/* the splinter */}
                  <circle cx="324" cy="203" r={pulling ? 9 : 2.5} fill={pulling ? 'url(#mriHot)' : '#94a3b8'} />
                  {/* mouth */}
                  {pulling ? (
                    <ellipse cx="318" cy="222" rx="5" ry="4" fill="#450a0a" />
                  ) : (
                    <path d="M 314 222 Q 318 225 322 222" stroke="#7c2d12" strokeWidth="1.4" fill="none" />
                  )}
                  {pulling && (
                    <g stroke="#f1f5f9" strokeWidth="1.2" fill="none" opacity="0.8">
                      <path d="M 300 190 q -3 -8 2 -12" />
                      <path d="M 346 190 q 3 -8 -2 -12" />
                    </g>
                  )}
                </g>
              </g>
            )}
          </g>

          {/* MRI scanner housing (drawn over the patient, bore semi-transparent) */}
          <rect x="380" y="60" width="220" height="92" rx="20" fill="url(#mriHousing)" />
          <rect x="380" y="238" width="220" height="62" rx="12" fill="url(#mriHousing)" />
          <rect x="380" y="150" width="220" height="90" fill="#0f172a" opacity="0.45" />
          <ellipse cx="380" cy="195" rx="16" ry="48" fill="none" stroke="#94a3b8" strokeWidth="8" />
          <text x="490" y="110" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="900" fontFamily="Inter, sans-serif">
            3T
          </text>
          <text x="490" y="128" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="JetBrains Mono, monospace">
            MAGNETOM UZL
          </text>

          {/* Magnetic field lines while pulling */}
          {pulling && (
            <g fill="none" stroke="#38bdf8" strokeWidth="2" className="mri-field">
              <path d="M 400 150 Q 490 100 580 150" />
              <path d="M 400 240 Q 490 290 580 240" />
              <path d="M 390 140 Q 490 70 590 140" opacity="0.6" />
              <path d="M 390 250 Q 490 320 590 250" opacity="0.6" />
            </g>
          )}
          {pulling && (
            <g fontFamily="JetBrains Mono, monospace" fontWeight="700">
              <rect x="200" y="96" width="170" height="44" rx="10" fill="#f8fafc" />
              <path d="M 300 140 L 320 160 L 290 140 Z" fill="#f8fafc" />
              <text x="285" y="114" textAnchor="middle" fill="#0f172a" fontSize="11">
                {nl ? 'Ik voel iets trekken...' : 'I feel a little tug...'}
              </text>
              <text x="285" y="130" textAnchor="middle" fill="#dc2626" fontSize="11">
                {nl ? 'IS DAT NORMAAL?!' : 'IS THAT NORMAL?!'}
              </text>
              <text x="620" y="36" textAnchor="end" fill="#fb923c" fontSize="12" className="animate-pulse">
                RF SAR: 37°C → 64°C 🔥
              </text>
            </g>
          )}

          {/* BOOM */}
          {exploded && (
            <g>
              {/* Neck stump smoke (cartoon) */}
              <g fill="#64748b">
                <circle cx="490" cy="205" r="14" className="mri-smoke" />
                <circle cx="500" cy="198" r="10" className="mri-smoke" style={{ animationDelay: '0.8s' }} />
                <circle cx="484" cy="196" r="8" className="mri-smoke" style={{ animationDelay: '1.5s' }} />
              </g>
              {/* The splinter, finally home on the magnet */}
              <polygon points="498,151 506,151 502,160" fill="#e2e8f0" stroke="#fbbf24" />
              <text x="512" y="166" fill="#fde047" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                *ting*
              </text>
              {phase === 'boom' && (
                <>
                  <polygon
                    className="mri-boom"
                    points="502,105 520,165 580,140 540,190 610,215 538,230 560,290 505,248 470,300 466,240 400,262 444,214 392,180 456,172 430,120 484,160"
                    fill="url(#mriBlast)"
                  />
                  {DEBRIS.map((d, i) => (
                    <g
                      key={i}
                      className="mri-debris"
                      style={{ ['--dx' as string]: `${d.dx}px`, ['--dy' as string]: `${d.dy}px`, ['--rot' as string]: `${d.rot}deg` } as React.CSSProperties}
                    >
                      <g transform={`translate(${500 + (i % 3) * 4} ${205 - (i % 2) * 4}) scale(1.6)`}>
                        <Debris kind={d.kind} />
                      </g>
                    </g>
                  ))}
                </>
              )}
              {/* The eyeball makes its escape */}
              <g className="mri-eye-roll">
                <circle cx="500" cy="205" r="11" fill="#fff" stroke="#cbd5e1" />
                <circle cx="504" cy="203" r="5" fill="#15803d" />
                <circle cx="505" cy="203" r="2.4" fill="#020617" />
                <path d="M 490 210 q -6 4 -10 2" stroke="#dc2626" strokeWidth="1.5" fill="none" />
              </g>
              <text
                x="320"
                y="110"
                textAnchor="middle"
                fill="#fde047"
                stroke="#7f1d1d"
                strokeWidth="3"
                paintOrder="stroke"
                fontSize="64"
                fontWeight="900"
                fontFamily="Impact, Inter, sans-serif"
                transform="rotate(-6 320 110)"
                className="pop-in"
              >
                KABOOM!
              </text>
            </g>
          )}
        </svg>

        {phase === 'boom' && <div className="absolute inset-0 bg-white mri-flash pointer-events-none" />}

        {phase === 'report' && (
          <div className="m-3 mt-0 rounded-xl bg-slate-900/95 border border-rose-500/60 p-3 text-xs text-slate-200 space-y-1.5 pop-in flow-root">
            <img
              src={gagImageUrl('popup-mri-kaboom.webp')}
              alt=""
              className="float-right ml-3 mb-1 w-40 sm:w-56 rounded-lg border border-slate-700"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="font-extrabold text-rose-300 text-sm">
              💥 {nl ? 'Incidentmelding: Never Event' : 'Incident Report: Never Event'}
            </div>
            <div className="font-mono text-[11px] leading-relaxed">
              <div>PID-5: {patientName}</div>
              <div>
                {nl ? 'Status: ADT^A03 (ontslag... definitief)' : 'Status: ADT^A03 (discharged... permanently)'}
              </div>
              <div>
                {nl
                  ? 'Splinter: teruggevonden, vastgeplakt aan de magneet. Oog: zoekgeraakt onder de kast.'
                  : 'Splinter: recovered, stuck to the magnet. Eye: last seen rolling under a cabinet.'}
              </div>
              <div>{nl ? 'Kosten helium quench: € 50.000. Kosten imago: onbetaalbaar.' : 'Helium quench: € 50,000. Reputation: priceless.'}</div>
            </div>
            <div className="text-slate-400 text-[11px]">
              {nl
                ? 'Gelukkig is dit een simulatie. In het echt staat de waarschuwing in het ORU^R01-verslag en de XDS-ontslagbrief.'
                : 'Luckily this is a simulation. In real life the warning is in the ORU^R01 report and the XDS discharge letter.'}
            </div>
            <button
              type="button"
              onClick={onRewind}
              className="mt-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
            >
              ⏪ {nl ? 'Terugspoelen: dit is nooit gebeurd' : 'Rewind: this never happened'}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
