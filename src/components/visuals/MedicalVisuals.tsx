import React from 'react';

export const EyePhotoVisual: React.FC<{ captured?: boolean }> = ({ captured = false }) => (
  <svg viewBox="0 0 260 170" className="w-full h-36 rounded-lg bg-slate-950 border border-slate-700">
    <defs>
      <radialGradient id="scleraGrad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#fef2f2" />
        <stop offset="70%" stopColor="#fecaca" />
        <stop offset="100%" stopColor="#fca5a5" />
      </radialGradient>
      <radialGradient id="irisGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="75%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#0c4a6e" />
      </radialGradient>
    </defs>
    <rect width="260" height="170" fill="#1e1b18" />
    {/* Skin & eye contour */}
    <path
      d="M 25 85 Q 130 22 235 85 Q 130 148 25 85 Z"
      fill="url(#scleraGrad)"
      stroke="#7f1d1d"
      strokeWidth="2.5"
    />
    {/* Irritated blood vessels */}
    <path d="M 45 84 Q 72 78 92 86" stroke="#dc2626" strokeWidth="1.4" fill="none" opacity="0.8" />
    <path d="M 168 80 Q 192 72 214 82" stroke="#dc2626" strokeWidth="1.5" fill="none" opacity="0.8" />
    <path d="M 176 93 Q 198 100 216 90" stroke="#ef4444" strokeWidth="1.2" fill="none" opacity="0.7" />
    {/* Iris & pupil */}
    <circle cx="130" cy="85" r="34" fill="url(#irisGrad)" />
    <circle cx="130" cy="85" r="14" fill="#020617" />
    <circle cx="122" cy="76" r="4.5" fill="#ffffff" opacity="0.85" />
    {/* Tiny metallic glint near limbus */}
    <polygon points="160,79 165,77 163,83" fill="#e2e8f0" stroke="#f59e0b" strokeWidth="0.9" />
    {/* Viewfinder Reticle */}
    <g stroke={captured ? '#10b981' : '#38bdf8'} strokeWidth="1.5" fill="none" opacity="0.85">
      <path d="M 20 35 L 20 20 L 35 20" />
      <path d="M 225 20 L 240 20 L 240 35" />
      <path d="M 20 135 L 20 150 L 35 150" />
      <path d="M 225 150 L 240 150 L 240 135" />
      <circle cx="162" cy="80" r="11" strokeDasharray="3 2" stroke="#f59e0b" />
    </g>
    <text x="14" y="162" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
      {captured ? 'DICOM VL PHOTO STORED (XC)' : 'OD - SLIT/MACRO VIEWFINDER'}
    </text>
  </svg>
);

export const OrbitXrayVisual: React.FC<{
  zoomed?: boolean;
  inverted?: boolean;
  showAnnotation?: boolean;
}> = ({ zoomed = false, inverted = false, showAnnotation = true }) => (
  <svg
    viewBox={zoomed ? '75 30 130 95' : '0 0 280 200'}
    className={`w-full h-44 rounded-lg border border-slate-700 transition-all duration-300 ${
      inverted ? 'bg-slate-100' : 'bg-black'
    }`}
  >
    <rect
      width="280"
      height="200"
      fill={inverted ? '#e2e8f0' : '#05070b'}
    />
    {/* Skull silhouette */}
    <ellipse
      cx="140"
      cy="102"
      rx="72"
      ry="82"
      fill={inverted ? '#cbd5e1' : '#1e293b'}
      stroke={inverted ? '#475569' : '#64748b'}
      strokeWidth="3"
    />
    {/* Cranial inner bone */}
    <ellipse
      cx="140"
      cy="96"
      rx="60"
      ry="68"
      fill={inverted ? '#94a3b8' : '#0f172a'}
    />
    {/* Nasal septum & sinuses */}
    <polygon
      points="140,86 130,122 150,122"
      fill={inverted ? '#e2e8f0' : '#020617'}
      stroke={inverted ? '#334155' : '#475569'}
      strokeWidth="1.5"
    />
    {/* Left & Right Orbits */}
    <ellipse
      cx="110"
      cy="86"
      rx="20"
      ry="16"
      fill={inverted ? '#f8fafc' : '#030712'}
      stroke={inverted ? '#334155' : '#94a3b8'}
      strokeWidth="2.4"
    />
    <ellipse
      cx="170"
      cy="86"
      rx="20"
      ry="16"
      fill={inverted ? '#f8fafc' : '#030712'}
      stroke={inverted ? '#334155' : '#94a3b8'}
      strokeWidth="2.4"
    />
    {/* Maxilla / mandible teeth hint */}
    <path
      d="M 110 144 Q 140 162 170 144"
      fill="none"
      stroke={inverted ? '#334155' : '#cbd5e1'}
      strokeWidth="4"
      strokeDasharray="5 2"
    />
    {/* Hyperdense Metallic Splinter in Right Orbit (anatomical right = viewer left x=116) */}
    <polygon
      points="114,82 119,80 118,86 113,85"
      fill={inverted ? '#020617' : '#ffffff'}
      stroke="#fbbf24"
      strokeWidth="0.6"
    />
    {showAnnotation && (
      <g>
        <circle cx="116" cy="83" r="10" fill="none" stroke="#f43f5e" strokeWidth="1.4" strokeDasharray="3 2" />
        <line x1="116" y1="73" x2="116" y2="52" stroke="#f43f5e" strokeWidth="1.2" />
        <rect x="64" y="34" width="106" height="16" rx="3" fill="#7f1d1d" fillOpacity="0.9" />
        <text x="117" y="45" textAnchor="middle" fill="#fecaca" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          METAALSPLINTER (R)
        </text>
      </g>
    )}
    <text x="10" y="18" fill={inverted ? '#0f172a' : '#38bdf8'} fontSize="8.5" fontFamily="JetBrains Mono, monospace">
      DX CRANIOCEREBRAL / ORBITS · R
    </text>
    <text x="10" y="192" fill={inverted ? '#334155' : '#94a3b8'} fontSize="8" fontFamily="JetBrains Mono, monospace">
      75 kVp · 12 mAs · W:4096 L:2048
    </text>
  </svg>
);

export const LiveEcgVisual: React.FC = () => (
  <div className="rounded-lg bg-slate-950 border border-emerald-500/40 p-2.5">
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
        </defs>
        <rect width="600" height="90" fill="url(#ecgGrid)" />
        <path
          d="M 0 52 L 25 52 L 32 45 L 38 52 L 45 52 L 48 56 L 54 16 L 60 66 L 65 52 L 76 52 Q 86 38 96 52 L 125 52 L 132 45 L 138 52 L 145 52 L 148 56 L 154 16 L 160 66 L 165 52 L 176 52 Q 186 38 196 52 L 215 52 L 222 10 L 235 80 L 248 44 Q 262 66 276 52 L 300 52
             L 325 52 L 332 45 L 338 52 L 345 52 L 348 56 L 354 16 L 360 66 L 365 52 L 376 52 Q 386 38 396 52 L 425 52 L 432 45 L 438 52 L 445 52 L 448 56 L 454 16 L 460 66 L 465 52 L 476 52 Q 486 38 496 52 L 515 52 L 522 10 L 535 80 L 548 44 Q 562 66 576 52 L 600 52"
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  </div>
);

export const EchoPacVisual: React.FC = () => (
  <svg viewBox="0 0 280 175" className="w-full h-40 rounded-lg bg-black border border-sky-500/40">
    <rect width="280" height="175" fill="#020617" />
    {/* Ultrasound sector cone */}
    <path d="M 140 16 L 32 158 A 175 175 0 0 0 248 158 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
    {/* Beating cardiac chambers */}
    <g className="echo-beat">
      <ellipse cx="122" cy="96" rx="28" ry="38" fill="#020617" stroke="#64748b" strokeWidth="4" />
      <ellipse cx="164" cy="100" rx="22" ry="32" fill="#020617" stroke="#64748b" strokeWidth="3.5" />
      {/* Bright metallic reflection inside right ventricle */}
      <polygon points="158,92 167,89 165,98" fill="#ffffff" />
      <line x1="163" y1="95" x2="178" y2="152" stroke="#000000" strokeWidth="5" opacity="0.65" />
      <circle cx="163" cy="94" r="9" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 2" />
    </g>
    <text x="12" y="18" fill="#38bdf8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
      GE EchoPAC · APICAL 4-CH · 62 FPS
    </text>
    <text x="12" y="166" fill="#fda4af" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
      HYPERECHOIC FOREIGN BODY IN RV!
    </text>
  </svg>
);

export const EndoscopicSurgeryVisual: React.FC<{
  archived?: boolean;
  codecLabel?: string;
}> = ({ archived = false, codecLabel = 'MPEG-4 H.264' }) => (
  <svg viewBox="0 0 280 170" className="w-full h-40 rounded-lg bg-slate-950 border border-slate-700">
    <rect width="280" height="170" fill="#090d16" />
    {/* Circular Endoscopic Scope Viewport */}
    <circle cx="140" cy="85" r="72" fill="#7f1d1d" stroke="#334155" strokeWidth="4" />
    <circle cx="140" cy="85" r="64" fill="#991b1b" opacity="0.65" />
    <ellipse cx="136" cy="88" rx="42" ry="30" fill="#b91c1c" opacity="0.6" />
    {/* Micro-forceps grasping the metallic splinter */}
    <path d="M 78 136 L 130 92" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
    <path d="M 130 92 L 143 84" stroke="#e2e8f0" strokeWidth="2.5" />
    <path d="M 130 92 L 141 94" stroke="#e2e8f0" strokeWidth="2.5" />
    <polygon points="142,84 150,82 147,91" fill="#f8fafc" stroke="#fbbf24" strokeWidth="1" />
    <circle cx="146" cy="87" r="11" fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="3 2" />
    {/* HUD */}
    <circle cx="22" cy="20" r="4.5" fill={archived ? '#10b981' : '#ef4444'} />
    <text x="31" y="23" fill="#f8fafc" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
      {archived ? 'ARCHIVED TO PACS' : 'OR4 LIVE CAM'}
    </text>
    <text x="12" y="160" fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono, monospace">
      1080p60 · {codecLabel}
    </text>
  </svg>
);

export const KneeCtVisual: React.FC = () => (
  <svg viewBox="0 0 260 175" className="w-full h-40 rounded-lg bg-black border border-slate-700">
    <rect width="260" height="175" fill="#030712" />
    {/* Soft tissue envelope */}
    <ellipse cx="130" cy="92" rx="64" ry="52" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
    {/* Distal Femoral Condyles */}
    <path
      d="M 88 94 C 86 70, 118 68, 130 82 C 142 68, 174 70, 172 94 C 170 116, 146 118, 130 108 C 114 118, 90 116, 88 94 Z"
      fill="#e2e8f0"
      stroke="#94a3b8"
      strokeWidth="2"
    />
    {/* Trabecular marrow */}
    <ellipse cx="108" cy="92" rx="12" ry="11" fill="#64748b" />
    <ellipse cx="152" cy="92" rx="12" ry="11" fill="#64748b" />
    {/* Patella */}
    <ellipse cx="130" cy="52" rx="22" ry="10" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
    {/* Minor Bone Bruise highlight */}
    <circle cx="152" cy="92" r="9" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
    <text x="10" y="16" fill="#38bdf8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
      CT KNEE R · AXIAL BONE · NO FRACTURE
    </text>
    <text x="10" y="166" fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono, monospace">
      120 kVp · W:2000 L:400 · SAFE ALTERNATIVE
    </text>
  </svg>
);
