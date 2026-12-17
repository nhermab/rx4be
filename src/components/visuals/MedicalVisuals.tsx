import React from 'react';
import { useOptionalImage } from './useOptionalImage';

const MONO = 'JetBrains Mono, monospace';

/* ------------------------------------------------------------------------ */
/* Shared SVG filters                                                        */
/* ------------------------------------------------------------------------ */

/** Film grain / quantum mottle overlay used by the radiology images. */
const GrainFilter: React.FC<{ id: string; freq?: number; seed?: number }> = ({ id, freq = 0.95, seed = 4 }) => (
  <filter id={id} x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed={seed} result="n" />
    <feColorMatrix
      in="n"
      type="matrix"
      values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.1 -0.45"
    />
  </filter>
);

/* ------------------------------------------------------------------------ */
/* Step 2 - Doctor's phone: lock screen (with a very expensive car)          */
/* ------------------------------------------------------------------------ */

export const DoctorLockScreen: React.FC<{ onUnlock: () => void; doctor: string }> = ({ onUnlock, doctor }) => {
  const wallpaper = useOptionalImage('doctor-car-wallpaper.webp');

  return (
    <button
      type="button"
      onClick={onUnlock}
      className="keep-dark relative block w-full h-36 rounded-lg overflow-hidden border border-slate-700 cursor-pointer group text-left"
      aria-label="Unlock phone"
    >
      {wallpaper ? (
        <img src={wallpaper} alt="" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <svg viewBox="0 0 260 170" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="lsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="45%" stopColor="#7c2d12" />
              <stop offset="75%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <linearGradient id="lsBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="40%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#4c0519" />
            </linearGradient>
            <linearGradient id="lsRoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="100%" stopColor="#0c0a09" />
            </linearGradient>
            <radialGradient id="lsSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="260" height="170" fill="url(#lsSky)" />
          <circle cx="200" cy="112" r="40" fill="url(#lsSun)" />
          {/* Palm trees, because Knokke */}
          <g stroke="#0c0a09" fill="#0c0a09">
            <path d="M 28 126 Q 32 90 26 70" strokeWidth="3" fill="none" />
            <path d="M 26 70 q -18 -4 -26 8 M 26 70 q 16 -10 30 -2 M 26 70 q -6 -14 -20 -16 M 26 70 q 10 -14 24 -14" strokeWidth="2.5" fill="none" />
            <path d="M 236 126 Q 232 96 240 80" strokeWidth="3" fill="none" />
            <path d="M 240 80 q -16 -6 -26 4 M 240 80 q 14 -8 22 0 M 240 80 q -4 -14 -16 -16" strokeWidth="2.5" fill="none" />
          </g>
          {/* Sea + road */}
          <rect y="118" width="260" height="10" fill="#0e7490" opacity="0.55" />
          <rect y="126" width="260" height="44" fill="url(#lsRoad)" />
          <path d="M 0 150 H 260" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="10 8" opacity="0.7" />
          {/* The car (definitely not leased) */}
          <g transform="translate(18 -4)">
            <ellipse cx="112" cy="146" rx="98" ry="6" fill="#000" opacity="0.6" />
            <path
              d="M 18 136 L 22 124 Q 40 116 70 112 L 98 99 Q 130 94 156 100 L 188 114 Q 210 117 216 124 L 218 136 Q 212 142 200 142 L 26 142 Q 18 141 18 136 Z"
              fill="url(#lsBody)"
              stroke="#4c0519"
              strokeWidth="1"
            />
            {/* windows */}
            <path d="M 80 112 L 102 102 Q 128 98 150 103 L 170 113 Z" fill="#0f172a" opacity="0.92" />
            <path d="M 126 100 L 124 113" stroke="#e11d48" strokeWidth="2" />
            {/* spoiler */}
            <path d="M 198 114 L 214 104 L 222 104 L 214 116 Z" fill="#111827" />
            {/* side intake + shine */}
            <path d="M 150 122 Q 170 120 182 126 L 160 128 Z" fill="#111827" opacity="0.8" />
            <path d="M 30 124 Q 100 112 196 120" stroke="#fecdd3" strokeWidth="1.4" fill="none" opacity="0.8" />
            <path d="M 24 128 L 40 126" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
            {/* wheels */}
            {[60, 178].map((x) => (
              <g key={x}>
                <circle cx={x} cy="140" r="14" fill="#0a0a0a" />
                <circle cx={x} cy="140" r="9" fill="#d4d4d8" />
                <circle cx={x} cy="140" r="7" fill="#27272a" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <line
                    key={a}
                    x1={x}
                    y1="140"
                    x2={x + 7 * Math.cos((a * Math.PI) / 180)}
                    y2={140 + 7 * Math.sin((a * Math.PI) / 180)}
                    stroke="#d4d4d8"
                    strokeWidth="1.6"
                  />
                ))}
                <rect x={x - 3} y="134" width="5" height="4" fill="#facc15" />
              </g>
            ))}
            <text x="98" y="138" fill="#fecdd3" fontSize="5" fontFamily={MONO} opacity="0.9">
              DR-OOG-1
            </text>
          </g>
        </svg>
      )}

      {/* Lock-screen chrome */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/40" />
      <div className="absolute top-1 left-0 right-0 text-center text-white drop-shadow">
        <div className="text-[8px] font-medium opacity-90">🔒 dinsdag 17 december</div>
        <div className="text-2xl font-extralight leading-none tracking-tight">07:42</div>
      </div>
      <div className="absolute top-[42px] left-1.5 right-1.5 space-y-0.5">
        <div className="rounded-md bg-white/20 backdrop-blur px-1.5 py-0.5 text-[8px] text-white leading-tight truncate">
          <b>Bank</b> · Leasing Q4: <b>€ 4.875,00</b> 💸
        </div>
        <div className="rounded-md bg-white/20 backdrop-blur px-1.5 py-0.5 text-[8px] text-white leading-tight truncate">
          <b>Golfclub</b> · Tee-time 14:00, {doctor} ⛳
        </div>
      </div>
      <div className="absolute bottom-0.5 left-0 right-0 text-center text-[8px] text-white/85 group-hover:text-white">
        Tik om te ontgrendelen · Face ID 🤓
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------------ */
/* Step 2 - Patient eye photo: a man in absolute agony                       */
/* ------------------------------------------------------------------------ */

const SCLERA_VEINS = [
  'M 62 92 Q 78 86 92 92 Q 98 95 104 90',
  'M 64 96 Q 80 100 96 98',
  'M 70 82 Q 84 80 98 84',
  'M 82 106 Q 92 102 100 104',
  'M 178 90 Q 162 84 150 88 Q 146 90 142 86',
  'M 176 96 Q 160 100 146 96',
  'M 168 80 Q 156 76 146 80',
  'M 160 106 Q 150 102 140 104',
  'M 88 92 l 4 -6 M 92 98 l 5 4 M 160 88 l -5 -5 M 156 98 l -4 5',
];

export const EyePhotoVisual: React.FC<{ captured?: boolean }> = ({ captured = false }) => {
  const photo = useOptionalImage('eye-agony.webp');
  const accent = captured ? '#10b981' : '#38bdf8';

  const reticle = (
    <g stroke={accent} strokeWidth="1.5" fill="none" opacity="0.9">
      <path d="M 14 36 L 14 20 L 30 20" />
      <path d="M 230 20 L 246 20 L 246 36" />
      <path d="M 14 134 L 14 150 L 30 150" />
      <path d="M 230 150 L 246 150 L 246 134" />
    </g>
  );

  if (photo) {
    return (
      <div className="relative w-full h-36 rounded-lg overflow-hidden border border-slate-700 bg-black">
        <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <svg viewBox="0 0 260 170" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          {reticle}
        </svg>
        {captured && <div key="flash" className="absolute inset-0 bg-white camera-flash pointer-events-none" />}
        <div className="absolute bottom-1 left-2 text-[9px] font-mono text-slate-200 drop-shadow">
          {captured ? 'DICOM VL PHOTO STORED (XC)' : 'OD - SLIT/MACRO VIEWFINDER'}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-36 rounded-lg overflow-hidden border border-slate-700 bg-black">
      <svg viewBox="0 0 260 170" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <radialGradient id="eyeSkin" cx="45%" cy="55%" r="75%">
            <stop offset="0%" stopColor="#e9a283" />
            <stop offset="55%" stopColor="#d07d61" />
            <stop offset="100%" stopColor="#7a3524" />
          </radialGradient>
          <radialGradient id="eyeSocket" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#7f2d1f" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7f2d1f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="eyeSclera" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fde2e2" />
            <stop offset="55%" stopColor="#f8a5a5" />
            <stop offset="100%" stopColor="#b91c1c" />
          </radialGradient>
          <radialGradient id="eyeIris" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a16207" />
            <stop offset="35%" stopColor="#15803d" />
            <stop offset="80%" stopColor="#14532d" />
            <stop offset="100%" stopColor="#052e16" />
          </radialGradient>
          <linearGradient id="eyeMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="eyeTear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.35" />
          </linearGradient>
          <clipPath id="eyeAlmond">
            <path d="M 58 93 Q 118 46 182 90 Q 120 132 58 93 Z" />
          </clipPath>
          <filter id="eyeSoft">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <GrainFilter id="eyeGrain" freq={1.3} seed={9} />
        </defs>

        <g className={captured ? '' : 'agony-shake'}>
          {/* Flushed, sweaty skin */}
          <rect x="-10" y="-10" width="280" height="190" fill="url(#eyeSkin)" />
          {/* Forehead pain wrinkles */}
          <g stroke="#8a3b27" strokeWidth="1.6" fill="none" opacity="0.6" strokeLinecap="round">
            <path d="M 70 18 Q 120 8 170 16" />
            <path d="M 80 27 Q 125 18 168 25" />
            <path d="M 150 30 Q 160 22 164 12" />
            <path d="M 160 34 Q 170 26 176 16" />
          </g>
          {/* Agony eyebrow: inner end shoots upward */}
          <path d="M 44 60 Q 100 48 150 40 Q 170 34 182 22" stroke="#3b2416" strokeWidth="10" fill="none" strokeLinecap="round" />
          <g stroke="#2a170c" strokeWidth="1.1" opacity="0.8">
            {Array.from({ length: 22 }).map((_, i) => {
              const x = 50 + i * 6;
              const y = 58 - i * 1.4 - (i > 15 ? (i - 15) * 2.5 : 0);
              return <line key={i} x1={x} y1={y + 3} x2={x + 5} y2={y - 3} />;
            })}
          </g>
          {/* Socket shadow, swollen lids */}
          <ellipse cx="120" cy="92" rx="82" ry="44" fill="url(#eyeSocket)" />
          <path d="M 50 92 Q 118 30 190 88" stroke="#a3442e" strokeWidth="6" fill="none" opacity="0.55" />
          <path d="M 54 96 Q 120 142 186 92" stroke="#b91c1c" strokeWidth="9" fill="none" opacity="0.55" filter="url(#eyeSoft)" />

          {/* The eye, wide open in horror */}
          <path d="M 58 93 Q 118 46 182 90 Q 120 132 58 93 Z" fill="url(#eyeSclera)" />
          <g clipPath="url(#eyeAlmond)">
            <g stroke="#b91c1c" strokeWidth="1.1" fill="none" opacity="0.85" strokeLinecap="round">
              {SCLERA_VEINS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            {/* Iris + pin-point pupil */}
            <circle cx="118" cy="89" r="23" fill="url(#eyeIris)" />
            <g stroke="#86efac" strokeWidth="0.6" opacity="0.45">
              {Array.from({ length: 40 }).map((_, i) => {
                const a = (i / 40) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={118 + 7 * Math.cos(a)}
                    y1={89 + 7 * Math.sin(a)}
                    x2={118 + 22 * Math.cos(a)}
                    y2={89 + 22 * Math.sin(a)}
                  />
                );
              })}
            </g>
            <circle cx="118" cy="89" r="23" fill="none" stroke="#052e16" strokeWidth="2.5" />
            <circle cx="118" cy="89" r="5" fill="#020617" />
            <ellipse cx="110" cy="80" rx="5" ry="3.5" fill="#fff" opacity="0.9" />
            <circle cx="126" cy="96" r="1.6" fill="#fff" opacity="0.6" />
            {/* Blood pooling where the shard went in */}
            <ellipse cx="146" cy="88" rx="10" ry="6" fill="#991b1b" opacity="0.8" filter="url(#eyeSoft)" />
          </g>
          {/* The metal splinter, sticking out of the eye */}
          <polygon points="141,88 152,80 176,62 170,74 150,90" fill="url(#eyeMetal)" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M 152 80 L 174 64" stroke="#fff" strokeWidth="0.8" opacity="0.8" />
          <path d="M 147 91 Q 150 100 148 108" stroke="#991b1b" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Lashes, upper lid */}
          <g stroke="#1c1008" strokeWidth="1.5" strokeLinecap="round">
            {Array.from({ length: 14 }).map((_, i) => {
              const t = (i + 1) / 15;
              const x = 58 + t * 124;
              const y = 93 - Math.sin(t * Math.PI) * 24 - 2;
              return <line key={i} x1={x} y1={y} x2={x - 3 + t * 6} y2={y - 7} />;
            })}
          </g>
          {/* Tears streaming */}
          <path d="M 64 98 Q 58 120 66 140 Q 70 156 62 172" stroke="url(#eyeTear)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 88 112 Q 86 130 92 150 Q 94 162 90 172" stroke="url(#eyeTear)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="66" cy="140" rx="3" ry="4.5" fill="#e0f2fe" opacity="0.85" className="tear-drip" />
          <ellipse cx="91" cy="150" rx="2.4" ry="3.6" fill="#e0f2fe" opacity="0.85" className="tear-drip" style={{ animationDelay: '0.7s' }} />
          {/* Sweat */}
          {[
            [36, 30],
            [200, 40],
            [214, 22],
          ].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M ${x} ${y} q 3 6 0 9 q -3 -3 0 -9 Z`} fill="#f0f9ff" opacity="0.85" />
          ))}
          {/* Bridge of nose */}
          <path d="M 204 60 Q 222 100 214 150 Q 226 160 250 158" stroke="#8a3b27" strokeWidth="3" fill="none" opacity="0.6" />
          <rect x="-10" y="-10" width="280" height="190" filter="url(#eyeGrain)" opacity="0.18" />
        </g>

        {/* Comic scream */}
        {!captured && (
          <text x="240" y="38" textAnchor="end" fill="#fde047" stroke="#7f1d1d" strokeWidth="0.8" fontSize="15" fontWeight="900" fontFamily="Impact, Inter, sans-serif" transform="rotate(-8 240 38)" className="scream-pop">
            AAAAARGH!!
          </text>
        )}

        {/* Viewfinder */}
        {reticle}
        <circle cx="152" cy="82" r="16" fill="none" stroke="#f59e0b" strokeWidth="1.3" strokeDasharray="3 2" />
        <rect x="20" y="136" width="150" height="12" rx="2" fill="#000" opacity="0.5" />
        <text x="24" y="144.6" fill="#e2e8f0" fontSize="8" fontFamily={MONO}>
          {captured ? 'DICOM VL PHOTO STORED (XC)' : 'OD · MACRO · ISO 3200 · 1/30s'}
        </text>
      </svg>
      {captured && <div className="absolute inset-0 bg-white camera-flash pointer-events-none" />}
    </div>
  );
};

/* ------------------------------------------------------------------------ */
/* Orbit X-ray (DX skull PA)                                                 */
/* ------------------------------------------------------------------------ */

export const OrbitXrayVisual: React.FC<{
  zoomed?: boolean;
  inverted?: boolean;
  showAnnotation?: boolean;
}> = ({ zoomed = false, inverted = false, showAnnotation = true }) => (
  <svg
    viewBox={zoomed ? '75 30 130 95' : '0 0 280 200'}
    className="w-full h-44 rounded-lg border border-slate-700 bg-black transition-all duration-300"
  >
    <defs>
      <radialGradient id="xrVault" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#1a212c" />
        <stop offset="78%" stopColor="#3a4452" />
        <stop offset="93%" stopColor="#aab4c0" />
        <stop offset="100%" stopColor="#5a6472" />
      </radialGradient>
      <radialGradient id="xrOrbit" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0b0f15" />
        <stop offset="75%" stopColor="#1a2029" />
        <stop offset="100%" stopColor="#8b95a3" />
      </radialGradient>
      <radialGradient id="xrSinus" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#06080c" />
        <stop offset="100%" stopColor="#2b333f" />
      </radialGradient>
      <radialGradient id="xrGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <filter id="xrBlur">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id="xrInvert">
        <feComponentTransfer>
          <feFuncR type="table" tableValues="1 0" />
          <feFuncG type="table" tableValues="1 0" />
          <feFuncB type="table" tableValues="1 0" />
        </feComponentTransfer>
      </filter>
      <GrainFilter id="xrGrain" freq={1.1} seed={3} />
    </defs>

    <g filter={inverted ? 'url(#xrInvert)' : undefined}>
      <rect width="280" height="200" fill="#030406" />
      {/* Neck soft tissue + cervical spine */}
      <path d="M 104 170 Q 104 200 100 210 L 180 210 Q 176 200 176 170 Z" fill="#1b2129" />
      <rect x="130" y="172" width="20" height="40" rx="4" fill="#3d4652" filter="url(#xrBlur)" />
      {/* Calvarium */}
      <ellipse cx="140" cy="100" rx="76" ry="86" fill="url(#xrVault)" />
      <ellipse cx="140" cy="94" rx="66" ry="74" fill="none" stroke="#7d8896" strokeWidth="2" opacity="0.55" filter="url(#xrBlur)" />
      {/* Sagittal suture + vascular markings */}
      <path d="M 140 16 Q 138 30 141 44 Q 139 54 140 62" stroke="#5a6472" strokeWidth="1" fill="none" strokeDasharray="2 1.5" />
      <path d="M 92 50 Q 100 62 96 74 M 188 50 Q 180 62 184 74" stroke="#4b5563" strokeWidth="1" fill="none" opacity="0.7" />
      {/* Frontal sinus */}
      <path d="M 128 66 Q 126 54 134 56 Q 138 48 144 56 Q 154 54 152 66 Q 140 72 128 66 Z" fill="url(#xrSinus)" stroke="#6b7684" strokeWidth="1" />
      {/* Petrous ridges crossing the orbits */}
      <path d="M 78 104 Q 102 96 122 100 M 202 104 Q 178 96 158 100" stroke="#9aa5b3" strokeWidth="3" fill="none" opacity="0.6" filter="url(#xrBlur)" />
      {/* Zygomatic arches */}
      <path d="M 72 112 Q 82 102 92 112 M 208 112 Q 198 102 188 112" stroke="#aab4c0" strokeWidth="4" fill="none" opacity="0.75" filter="url(#xrBlur)" />
      {/* Orbits */}
      {[110, 170].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="86" rx="21" ry="18" fill="url(#xrOrbit)" />
          <ellipse cx={cx} cy="86" rx="21" ry="18" fill="none" stroke="#c3cbd5" strokeWidth="2.4" opacity="0.85" />
          {/* innominate line */}
          <path d={cx < 140 ? 'M 92 80 Q 96 92 100 102' : 'M 188 80 Q 184 92 180 102'} stroke="#8b95a3" strokeWidth="1.4" fill="none" />
          {/* superior orbital fissure */}
          <path d={cx < 140 ? 'M 116 92 L 124 84' : 'M 164 92 L 156 84'} stroke="#0b0f15" strokeWidth="2.5" />
        </g>
      ))}
      {/* Nasal cavity, septum, turbinates */}
      <path d="M 140 92 Q 124 118 128 138 Q 140 142 152 138 Q 156 118 140 92 Z" fill="#090c11" stroke="#6b7684" strokeWidth="1.2" />
      <line x1="140" y1="96" x2="140" y2="138" stroke="#8b95a3" strokeWidth="1.6" />
      <path d="M 130 118 q 5 -2 8 2 M 150 118 q -5 -2 -8 2 M 129 128 q 5 -2 9 2 M 151 128 q -5 -2 -9 2" stroke="#4b5563" strokeWidth="2" fill="none" />
      {/* Maxillary sinuses */}
      <path d="M 100 108 Q 96 126 108 136 Q 120 136 124 122 Q 122 108 100 108 Z" fill="url(#xrSinus)" stroke="#6b7684" strokeWidth="1" />
      <path d="M 180 108 Q 184 126 172 136 Q 160 136 156 122 Q 158 108 180 108 Z" fill="url(#xrSinus)" stroke="#6b7684" strokeWidth="1" />
      {/* Mandible */}
      <path d="M 82 120 Q 84 160 108 176 Q 140 190 172 176 Q 196 160 198 120" stroke="#b8c1cc" strokeWidth="5" fill="none" opacity="0.8" filter="url(#xrBlur)" />
      {/* Teeth */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 108 + i * 5.6;
        const dy = Math.abs(i - 5.5) * 0.9;
        return (
          <g key={i}>
            <rect x={x} y={142 + dy} width="4.6" height="9" rx="1.6" fill="#d9dee5" />
            <rect x={x} y={153 + dy} width="4.6" height="9" rx="1.6" fill="#c3cbd5" />
          </g>
        );
      })}
      {/* Dental filling (also radio-opaque, also funny) */}
      <rect x="120.6" y="145.5" width="3.6" height="3" fill="#ffffff" />
      {/* Hyperdense metallic splinter - anatomical right orbit (viewer left) */}
      <circle cx="116" cy="83" r="6" fill="url(#xrGlow)" />
      <polygon points="113,84 117,79.5 120,80.5 116,86" fill="#ffffff" />
      {/* Quantum mottle */}
      <rect width="280" height="200" filter="url(#xrGrain)" opacity="0.22" />
    </g>

    {showAnnotation && (
      <g>
        <circle cx="116" cy="83" r="10" fill="none" stroke="#f43f5e" strokeWidth="1.4" strokeDasharray="3 2" />
        <line x1="116" y1="73" x2="116" y2="52" stroke="#f43f5e" strokeWidth="1.2" />
        <rect x="64" y="34" width="106" height="16" rx="3" fill="#7f1d1d" fillOpacity="0.9" />
        <text x="117" y="45" textAnchor="middle" fill="#fecaca" fontSize="8" fontWeight="700" fontFamily={MONO}>
          METAALSPLINTER (R)
        </text>
      </g>
    )}
    <text x="10" y="18" fill={inverted ? '#0f172a' : '#38bdf8'} fontSize="8.5" fontFamily={MONO}>
      DX CRANIOCEREBRAL / ORBITS · R
    </text>
    <text x="270" y="18" textAnchor="end" fill={inverted ? '#0f172a' : '#e2e8f0'} fontSize="11" fontWeight="700" fontFamily={MONO}>
      R
    </text>
    <text x="10" y="192" fill={inverted ? '#334155' : '#94a3b8'} fontSize="8" fontFamily={MONO}>
      75 kVp · 12 mAs · W:4096 L:2048
    </text>
  </svg>
);

/* ------------------------------------------------------------------------ */
/* ECG                                                                       */
/* ------------------------------------------------------------------------ */

export const LiveEcgVisual: React.FC = () => (
  <div className="keep-dark rounded-lg bg-slate-950 border border-emerald-500/40 p-2.5">
    <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
      <span className="text-emerald-400 font-bold">LEAD II · 25 mm/s · 10 mm/mV</span>
      <span className="text-rose-400 font-bold animate-pulse">HR 112 bpm · FREQUENT PVCs</span>
    </div>
    <div className="relative h-24 overflow-hidden rounded bg-[#02120a] border border-emerald-900/60">
      <svg viewBox="0 0 600 90" className="w-[200%] h-full ecg-sweep">
        <defs>
          <pattern id="ecgGrid" width="15" height="15" patternUnits="userSpaceOnUse">
            <path d="M 15 0 L 0 0 0 15" fill="none" stroke="#064e3b" strokeWidth="0.6" />
          </pattern>
          <filter id="ecgGlow">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width="600" height="90" fill="url(#ecgGrid)" />
        <path
          d="M 0 52 L 25 52 L 32 45 L 38 52 L 45 52 L 48 56 L 54 16 L 60 66 L 65 52 L 76 52 Q 86 38 96 52 L 125 52 L 132 45 L 138 52 L 145 52 L 148 56 L 154 16 L 160 66 L 165 52 L 176 52 Q 186 38 196 52 L 215 52 L 222 10 L 235 80 L 248 44 Q 262 66 276 52 L 300 52
             L 325 52 L 332 45 L 338 52 L 345 52 L 348 56 L 354 16 L 360 66 L 365 52 L 376 52 Q 386 38 396 52 L 425 52 L 432 45 L 438 52 L 445 52 L 448 56 L 454 16 L 460 66 L 465 52 L 476 52 Q 486 38 496 52 L 515 52 L 522 10 L 535 80 L 548 44 Q 562 66 576 52 L 600 52"
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinejoin="round"
          filter="url(#ecgGlow)"
        />
      </svg>
    </div>
  </div>
);

/* ------------------------------------------------------------------------ */
/* EchoPAC apical 4-chamber with speckle                                     */
/* ------------------------------------------------------------------------ */

export const EchoPacVisual: React.FC = () => (
  <svg viewBox="0 0 280 175" className="w-full h-40 rounded-lg bg-black border border-sky-500/40">
    <defs>
      <clipPath id="echoSector">
        <path d="M 140 16 L 34 150 A 170 170 0 0 0 246 150 Z" />
      </clipPath>
      <filter id="echoSpeckle" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85 0.32" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="arithmetic" k1="2.1" k2="0" k3="0" k4="0" />
      </filter>
      <filter id="echoSoft">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <linearGradient id="echoShadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#000" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id="echoGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="280" height="175" fill="#000" />

    <g clipPath="url(#echoSector)">
      <g filter="url(#echoSpeckle)">
        {/* Background tissue gain */}
        <rect width="280" height="175" fill="#3a3d42" />
        <path d="M 140 16 L 34 150 A 170 170 0 0 0 246 150 Z" fill="#55595f" opacity="0.5" />
        <g className="echo-beat">
          {/* Myocardium (bright) */}
          <g fill="#b9bec6" filter="url(#echoSoft)">
            <ellipse cx="160" cy="78" rx="30" ry="46" transform="rotate(-12 160 78)" />
            <ellipse cx="114" cy="84" rx="24" ry="38" transform="rotate(14 114 84)" />
            <ellipse cx="158" cy="134" rx="26" ry="20" />
            <ellipse cx="116" cy="134" rx="24" ry="20" />
          </g>
          {/* Blood pools (anechoic) */}
          <g fill="#050506" filter="url(#echoSoft)">
            <ellipse cx="161" cy="82" rx="19" ry="36" transform="rotate(-12 161 82)" />
            <ellipse cx="113" cy="88" rx="14" ry="28" transform="rotate(14 113 88)" />
            <ellipse cx="158" cy="136" rx="17" ry="13" />
            <ellipse cx="116" cy="136" rx="15" ry="13" />
          </g>
          {/* AV valves */}
          <g stroke="#e5e7eb" strokeWidth="2.4" strokeLinecap="round" className="valve-flap">
            <path d="M 146 120 L 156 112 M 172 120 L 164 112" />
            <path d="M 104 120 L 112 113 M 126 120 L 118 113" />
          </g>
        </g>
      </g>

      {/* Foreign body in RV: bright reflector + acoustic shadow + comet tail */}
      <g className="echo-beat">
        <path d="M 108 92 L 118 92 L 134 175 L 92 175 Z" fill="url(#echoShadow)" />
        <circle cx="113" cy="88" r="8" fill="url(#echoGlow)" opacity="0.8" />
        <polygon points="108,88 117,84 116,92" fill="#ffffff" />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="109" y1={96 + i * 5} x2="117" y2={96 + i * 5} stroke="#fff" strokeWidth="1.2" opacity={0.7 - i * 0.15} />
        ))}
        <circle cx="113" cy="88" r="10" fill="none" stroke="#f43f5e" strokeWidth="1.4" strokeDasharray="3 2" />
      </g>
    </g>

    {/* Sector outline, depth scale, labels */}
    <path d="M 140 16 L 34 150 A 170 170 0 0 0 246 150 Z" fill="none" stroke="#334155" strokeWidth="1" />
    {Array.from({ length: 7 }).map((_, i) => (
      <circle key={i} cx={252} cy={30 + i * 20} r="1.4" fill="#94a3b8" />
    ))}
    <g fill="#cbd5e1" fontSize="7" fontFamily={MONO} opacity="0.85">
      <text x="98" y="68">RV</text>
      <text x="168" y="64">LV</text>
      <text x="104" y="160">RA</text>
      <text x="164" y="160">LA</text>
    </g>
    <circle cx="140" cy="16" r="2.5" fill="#38bdf8" />
    {/* Mini ECG trace */}
    <path d="M 12 158 h 10 l 3 -3 l 3 3 h 4 l 2 -12 l 3 18 l 2 -6 h 12 q 4 -5 8 0 h 10" stroke="#22c55e" strokeWidth="1" fill="none" />
    <text x="12" y="18" fill="#38bdf8" fontSize="8.5" fontFamily={MONO}>
      GE EchoPAC · APICAL 4-CH · 62 FPS
    </text>
    <text x="12" y="30" fill="#64748b" fontSize="7" fontFamily={MONO}>
      M5Sc · 1.7/3.3 MHz · Gn 54
    </text>
    <text x="12" y="172" fill="#fda4af" fontSize="8.5" fontWeight="700" fontFamily={MONO}>
      HYPERECHOIC FOREIGN BODY IN RV!
    </text>
  </svg>
);

/* ------------------------------------------------------------------------ */
/* Digital OR endoscopic feed - nightmare fuel edition                      */
/* ------------------------------------------------------------------------ */

export const EndoscopicSurgeryVisual: React.FC<{
  archived?: boolean;
  codecLabel?: string;
}> = ({ archived = false, codecLabel = 'MPEG-4 H.264' }) => (
  <svg viewBox="0 0 280 170" className="w-full h-40 rounded-lg bg-black border border-slate-700">
    <defs>
      <clipPath id="orScope">
        <circle cx="140" cy="85" r="74" />
      </clipPath>
      <filter id="orFlesh" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="4" seed="11" result="n">
          <animate attributeName="seed" values="11;12;11" dur="2.2s" repeatCount="indefinite" />
        </feTurbulence>
        <feColorMatrix
          in="n"
          type="matrix"
          values="1.25 0 0 0 0.02  0.08 0 0 0 -0.02  0.06 0 0 0 0  0 0 0 0 1"
        />
      </filter>
      <filter id="orWet">
        <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="5" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="8" />
      </filter>
      <filter id="orBlur">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <radialGradient id="orVignette" cx="50%" cy="50%" r="50%">
        <stop offset="60%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.95" />
      </radialGradient>
      <radialGradient id="orWound" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0a0000" />
        <stop offset="70%" stopColor="#3b0505" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </radialGradient>
      <linearGradient id="orSteel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f1f5f9" />
        <stop offset="60%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
    </defs>
    <rect width="280" height="170" fill="#050505" />

    <g clipPath="url(#orScope)">
      <g className="tissue-throb">
        {/* Raw, wet tissue */}
        <rect x="60" y="5" width="160" height="160" filter="url(#orFlesh)" />
        <rect x="60" y="5" width="160" height="160" fill="#450a0a" opacity="0.4" />
        {/* Blood pooling everywhere */}
        <g fill="#7f1d1d" opacity="0.9" filter="url(#orWet)">
          <ellipse cx="96" cy="140" rx="34" ry="16" />
          <ellipse cx="196" cy="140" rx="26" ry="18" />
          <ellipse cx="184" cy="40" rx="18" ry="10" />
        </g>
        <g fill="#dc2626" opacity="0.55">
          <ellipse cx="92" cy="136" rx="10" ry="3" />
          <ellipse cx="200" cy="134" rx="7" ry="2.5" />
        </g>
        {/* Throbbing veins */}
        <g stroke="#3b0764" fill="none" strokeLinecap="round" filter="url(#orWet)" opacity="0.85">
          <path d="M 70 40 Q 100 60 112 50 Q 126 40 150 56" strokeWidth="4">
            <animate attributeName="stroke-width" values="3;5.5;3" dur="0.9s" repeatCount="indefinite" />
          </path>
          <path d="M 112 50 Q 108 30 120 16" strokeWidth="2.4" />
          <path d="M 200 120 Q 180 110 176 128 Q 172 146 150 150" strokeWidth="3.5">
            <animate attributeName="stroke-width" values="2.5;5;2.5" dur="0.9s" repeatCount="indefinite" />
          </path>
          <path d="M 176 128 Q 196 140 204 156" strokeWidth="2" />
        </g>
        {/* Gaping incision held open by retractors */}
        <path
          d="M 100 70 Q 112 56 140 60 Q 172 58 184 76 Q 190 98 170 112 Q 140 124 112 112 Q 92 98 100 70 Z"
          fill="url(#orWound)"
          stroke="#450a0a"
          strokeWidth="3"
          filter="url(#orWet)"
        />
        {/* Something in there is pulsing. You don't want to know. */}
        <ellipse cx="138" cy="94" rx="20" ry="12" fill="#991b1b" opacity="0.9" filter="url(#orWet)">
          <animate attributeName="rx" values="18;24;18" dur="0.9s" repeatCount="indefinite" />
          <animate attributeName="ry" values="10;14;10" dur="0.9s" repeatCount="indefinite" />
        </ellipse>
        {/* Blood welling up and overflowing */}
        <ellipse cx="146" cy="104" rx="16" ry="6" fill="#b91c1c">
          <animate attributeName="rx" values="10;22;10" dur="3s" repeatCount="indefinite" />
        </ellipse>
        <path d="M 128 112 Q 126 130 130 150" stroke="#991b1b" strokeWidth="5" fill="none" strokeLinecap="round">
          <animate attributeName="stroke-dasharray" values="0 60;60 0" dur="2.6s" repeatCount="indefinite" />
        </path>
        <path d="M 164 112 Q 168 126 164 140" stroke="#991b1b" strokeWidth="3.5" fill="none" strokeLinecap="round">
          <animate attributeName="stroke-dasharray" values="0 40;40 0" dur="3.4s" repeatCount="indefinite" />
        </path>
        {/* Glistening specular highlights */}
        <g fill="#fff" opacity="0.7">
          <ellipse cx="92" cy="58" rx="5" ry="1.6" transform="rotate(-20 92 58)" />
          <ellipse cx="178" cy="66" rx="4" ry="1.4" transform="rotate(25 178 66)" />
          <ellipse cx="120" cy="128" rx="3" ry="1" />
          <ellipse cx="190" cy="104" rx="3.5" ry="1.2" />
          <ellipse cx="150" cy="70" rx="2.5" ry="0.9" />
        </g>
      </g>

      {/* Retractor hooks */}
      <g fill="none" stroke="url(#orSteel)" strokeWidth="4" strokeLinecap="round">
        <path d="M 40 60 L 92 68 Q 100 70 100 78" />
        <path d="M 240 70 L 190 76 Q 182 78 184 86" />
      </g>
      {/* Micro-forceps grabbing the splinter */}
      <path d="M 70 150 L 130 100" stroke="url(#orSteel)" strokeWidth="6" strokeLinecap="round" />
      <path d="M 130 100 L 143 90" stroke="#e2e8f0" strokeWidth="2.5" />
      <path d="M 130 100 L 142 101" stroke="#e2e8f0" strokeWidth="2.5" />
      <polygon points="142,90 152,87 148,97" fill="#f8fafc" stroke="#fbbf24" strokeWidth="1" />
      <circle cx="147" cy="92" r="11" fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="3 2" />
      {/* Cautery smoke */}
      <g fill="#e5e7eb" filter="url(#orBlur)">
        <ellipse cx="150" cy="78" rx="10" ry="6" className="smoke-rise" opacity="0.45" />
        <ellipse cx="158" cy="70" rx="7" ry="5" className="smoke-rise" style={{ animationDelay: '1s' }} opacity="0.35" />
      </g>
      {/* Blood splatter ON the lens */}
      <g fill="#7f1d1d" opacity="0.75">
        <circle cx="196" cy="40" r="9" />
        <circle cx="206" cy="52" r="4" />
        <circle cx="184" cy="32" r="3" />
        <circle cx="210" cy="36" r="2" />
        <path d="M 196 48 Q 199 64 196 76 Q 193 64 196 48 Z">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 6;0 0" dur="4s" repeatCount="indefinite" />
        </path>
        <circle cx="86" cy="134" r="6" />
        <circle cx="96" cy="140" r="2.5" />
      </g>
      <circle cx="140" cy="85" r="74" fill="url(#orVignette)" />
    </g>
    <circle cx="140" cy="85" r="74" fill="none" stroke="#1f2937" strokeWidth="4" />

    {/* HUD */}
    <circle cx="16" cy="18" r="4" fill={archived ? '#10b981' : '#ef4444'} className={archived ? '' : 'animate-pulse'} />
    <text x="24" y="21" fill="#f8fafc" fontSize="8" fontFamily={MONO}>
      {archived ? 'ARCHIVED TO PACS' : 'REC · OR4 LIVE'}
    </text>
    <g fontSize="7" fontFamily={MONO} textAnchor="end">
      <text x="270" y="18" fill="#fca5a5">HR 142 ♥</text>
      <text x="270" y="28" fill="#fca5a5">SUCTION: MAX</text>
      <text x="270" y="38" fill="#fde047">SURGEON HR 171</text>
    </g>
    <text x="10" y="162" fill="#94a3b8" fontSize="8" fontFamily={MONO}>
      1080p60 · {codecLabel}
    </text>
  </svg>
);

/* ------------------------------------------------------------------------ */
/* CT knee, axial bone window                                                */
/* ------------------------------------------------------------------------ */

export const KneeCtVisual: React.FC = () => (
  <svg viewBox="0 0 260 175" className="w-full h-40 rounded-lg bg-black border border-slate-700">
    <defs>
      <filter id="ctTrab" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="21" result="n" />
        <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="arithmetic" k1="1.9" k2="0" k3="0" k4="0" />
      </filter>
      <filter id="ctSoft">
        <feGaussianBlur stdDeviation="0.8" />
      </filter>
      <GrainFilter id="ctGrain" freq={1.2} seed={8} />
    </defs>
    <rect width="260" height="175" fill="#000" />
    {/* Skin & subcutaneous fat */}
    <path d="M 64 92 Q 62 44 130 36 Q 198 44 196 92 Q 194 146 130 152 Q 66 146 64 92 Z" fill="#2e3238" stroke="#5b616a" strokeWidth="1.5" />
    <path d="M 74 92 Q 72 52 130 46 Q 188 52 186 92 Q 184 138 130 142 Q 76 138 74 92 Z" fill="#3c4148" />
    {/* Muscle bellies */}
    <g fill="#474c54" filter="url(#ctSoft)">
      <ellipse cx="96" cy="124" rx="18" ry="12" />
      <ellipse cx="164" cy="124" rx="18" ry="12" />
      <ellipse cx="130" cy="132" rx="14" ry="8" />
    </g>
    {/* Popliteal vessels */}
    <circle cx="124" cy="122" r="4.5" fill="#575d66" />
    <circle cx="134" cy="124" r="5.5" fill="#575d66" />
    {/* Femoral condyles with trabecular bone */}
    <g filter="url(#ctTrab)">
      <path
        d="M 88 94 C 86 66, 118 64, 130 78 C 142 64, 174 66, 172 94 C 170 116, 148 118, 136 104 L 124 104 C 112 118, 90 116, 88 94 Z"
        fill="#9ea4ad"
      />
    </g>
    <path
      d="M 88 94 C 86 66, 118 64, 130 78 C 142 64, 174 66, 172 94 C 170 116, 148 118, 136 104 L 124 104 C 112 118, 90 116, 88 94 Z"
      fill="none"
      stroke="#f1f5f9"
      strokeWidth="3"
    />
    {/* Patella */}
    <g filter="url(#ctTrab)">
      <path d="M 108 54 Q 130 40 152 54 Q 146 64 130 64 Q 114 64 108 54 Z" fill="#9ea4ad" />
    </g>
    <path d="M 108 54 Q 130 40 152 54 Q 146 64 130 64 Q 114 64 108 54 Z" fill="none" stroke="#f1f5f9" strokeWidth="2.6" />
    {/* Patellar tendon / joint fluid */}
    <path d="M 112 66 Q 130 72 148 66" stroke="#2a2e33" strokeWidth="3" fill="none" />
    {/* Hamstring tendons */}
    {[
      [82, 110],
      [178, 108],
      [88, 120],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#20242a" />
    ))}
    <rect width="260" height="175" filter="url(#ctGrain)" opacity="0.16" />
    {/* Minor bone bruise highlight */}
    <circle cx="154" cy="92" r="9" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
    <text x="10" y="16" fill="#38bdf8" fontSize="8.5" fontFamily={MONO}>
      CT KNEE R · AXIAL BONE · NO FRACTURE
    </text>
    <g fill="#94a3b8" fontSize="7" fontFamily={MONO}>
      <text x="250" y="16" textAnchor="end">A</text>
      <text x="250" y="160" textAnchor="end">IM 42/118</text>
    </g>
    <text x="10" y="166" fill="#94a3b8" fontSize="8" fontFamily={MONO}>
      120 kVp · W:2000 L:400 · SAFE ALTERNATIVE
    </text>
  </svg>
);
