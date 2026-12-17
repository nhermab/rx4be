import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, Radio, ShieldAlert } from 'lucide-react';
import { t } from '../data/i18n';
import { useJourney } from '../context/JourneyContext';
import { MapNodeId, ProtocolType } from '../types/journey';

type NodeIconKind =
  | 'wrench'
  | 'home'
  | 'phone'
  | 'stethoscope'
  | 'idcard'
  | 'eye'
  | 'desk'
  | 'xray'
  | 'magnet'
  | 'ct'
  | 'server'
  | 'list'
  | 'database'
  | 'bridge'
  | 'shield'
  | 'cloud'
  | 'cross'
  | 'pulse'
  | 'bed'
  | 'video'
  | 'flask';

interface NodeCoord {
  x: number;
  y: number;
  w: number;
  h: number;
  icon: NodeIconKind;
  label: string;
  sublabel?: string;
  kind: 'room' | 'server' | 'external';
  roleDesc: { nl: string; en: string };
}

const NODE_COORDS: Record<MapNodeId, NodeCoord> = {
  // Zone 1: Home / Workshop (x=10..308, y=10..102)
  home_workshop: {
    x: 62,
    y: 66,
    w: 88,
    h: 52,
    icon: 'wrench',
    label: 'Werkplaats',
    sublabel: 'Slijpschijf',
    kind: 'room',
    roleDesc: {
      nl: 'Thuiswerkplaats waar het oogongeval gebeurt tijdens metaal slijpen.',
      en: 'Home workshop where the eye injury occurs while grinding metal.',
    },
  },
  home_living: {
    x: 158,
    y: 66,
    w: 88,
    h: 52,
    icon: 'home',
    label: 'Thuis',
    sublabel: 'Herstel',
    kind: 'room',
    roleDesc: {
      nl: 'Woonkamer: patiënt rust uit, valt flauw in Stap 6, en herstelt later.',
      en: 'Home living room: patient rests, faints in Step 6, and recovers.',
    },
  },
  patient_phone: {
    x: 254,
    y: 66,
    w: 88,
    h: 52,
    icon: 'phone',
    label: 'Smartphone',
    sublabel: 'mynexuz',
    kind: 'external',
    roleDesc: {
      nl: 'mynexuzhealth app: bekijkt RX/OK-video via DICOMweb en boekt via FHIR.',
      en: 'mynexuzhealth app: views RX/OR video via DICOMweb and books via FHIR.',
    },
  },

  // Zone 2: GP Practice (x=316..430, y=10..102)
  gp_practice: {
    x: 373,
    y: 66,
    w: 98,
    h: 52,
    icon: 'stethoscope',
    label: 'Huisarts',
    sublabel: 'PACSonWEB',
    kind: 'external',
    roleDesc: {
      nl: 'Huisartsenpraktijk: beheert SumEHR op Vitalink en bekijkt beelden via PACSonWEB.',
      en: 'GP practice: publishes SumEHR to Vitalink and views studies via PACSonWEB.',
    },
  },

  // Zone 3: Hospital 1 - UZ Leuven (x=10..430, y=114..336, divider x=320)
  uzl_reg: {
    x: 66,
    y: 176,
    w: 92,
    h: 54,
    icon: 'idcard',
    label: 'Inschrijving',
    sublabel: 'eID + IC',
    kind: 'room',
    roleDesc: {
      nl: 'Hoofdingang UZ Leuven: leest eID-chip, stuurt ADT^A04 en registreert eHealth IC.',
      en: 'UZ Leuven main desk: reads Belgian eID, sends ADT^A04, and registers eHealth IC.',
    },
  },
  uzl_ophth: {
    x: 166,
    y: 176,
    w: 92,
    h: 54,
    icon: 'eye',
    label: 'Oogheelkunde',
    sublabel: 'Companion',
    kind: 'room',
    roleDesc: {
      nl: 'Raadpleging Oogheelkunde: neemt oogfoto (STOW-RS) en plaatst RX-order.',
      en: 'Ophthalmology clinic: captures eye photo (STOW-RS) and places RX order.',
    },
  },
  uzl_rad_desk: {
    x: 266,
    y: 176,
    w: 92,
    h: 54,
    icon: 'desk',
    label: 'Rad. Balie',
    sublabel: 'Route 214',
    kind: 'room',
    roleDesc: {
      nl: 'Radiologie Onthaal (Route 214): Safety catch MRI → CT in Stap 13.',
      en: 'Radiology Reception (Route 214): Safety catch MRI → CT in Step 13.',
    },
  },
  uzl_rx: {
    x: 66,
    y: 254,
    w: 92,
    h: 54,
    icon: 'xray',
    label: 'RX Zaal 2',
    sublabel: 'UZL_RX_RM02',
    kind: 'room',
    roleDesc: {
      nl: 'Digitale Röntgenzaal 2: MWL C-FIND + DX C-STORE.',
      en: 'Digital X-Ray Room 2: MWL C-FIND + DX C-STORE.',
    },
  },
  uzl_mri: {
    x: 166,
    y: 254,
    w: 92,
    h: 54,
    icon: 'magnet',
    label: 'MRI 3T',
    sublabel: '3 Tesla',
    kind: 'room',
    roleDesc: {
      nl: '3-Tesla MRI: geblokkeerd wegens metaalsplinter contra-indicatie!',
      en: '3-Tesla MRI: blocked due to metallic splinter contraindication!',
    },
  },
  uzl_ct: {
    x: 266,
    y: 254,
    w: 92,
    h: 54,
    icon: 'ct',
    label: 'CT Zaal 1',
    sublabel: 'UZL_CT_RM01',
    kind: 'room',
    roleDesc: {
      nl: 'CT Zaal 1: veilig alternatief voor kniescan na MRI-annulatie.',
      en: 'CT Room 1: safe alternative knee scan after MRI cancellation.',
    },
  },

  // UZ Leuven Servers
  uzl_kws: {
    x: 375,
    y: 166,
    w: 94,
    h: 39,
    icon: 'server',
    label: 'KWS (HIS)',
    sublabel: 'EMR',
    kind: 'server',
    roleDesc: {
      nl: 'Klinisch Werkstation (KWS): centraal ziekenhuisinformatiesysteem & orderbeheer.',
      en: 'Clinical Workstation (KWS): core hospital EMR & order entry.',
    },
  },
  uzl_ris: {
    x: 375,
    y: 212,
    w: 94,
    h: 39,
    icon: 'list',
    label: 'RIS / MWL',
    sublabel: 'UZL_RIS_MWL',
    kind: 'server',
    roleDesc: {
      nl: 'Radiologie Informatie Systeem: beheert AccessionNumbers, MWL en verslagen.',
      en: 'Radiology Information System: manages AccessionNumbers, MWL, and reports.',
    },
  },
  uzl_pacs: {
    x: 375,
    y: 258,
    w: 94,
    h: 39,
    icon: 'database',
    label: 'PACS',
    sublabel: 'DIMSE/WADO',
    kind: 'server',
    roleDesc: {
      nl: 'UZ Leuven PACS: archief voor DX, CT, XC en DICOMweb / C-MOVE.',
      en: 'UZ Leuven PACS: archive for DX, CT, XC, DICOMweb, and C-MOVE.',
    },
  },
  uzl_fhir: {
    x: 375,
    y: 304,
    w: 94,
    h: 39,
    icon: 'bridge',
    label: 'FHIR / Mirth',
    sublabel: 'Gateway',
    kind: 'server',
    roleDesc: {
      nl: 'FHIR REST API & Mirth Connect: vertaalt app-calls naar HL7v2.',
      en: 'FHIR REST API & Mirth Connect: translates mobile calls into HL7v2.',
    },
  },

  // Zone 4: Belgian eHealth Cloud (x=10..430, y=348..444)
  ehealth_platform: {
    x: 118,
    y: 404,
    w: 192,
    h: 52,
    icon: 'shield',
    label: 'eHealth Platform',
    sublabel: 'eID · IC · Vitalink',
    kind: 'external',
    roleDesc: {
      nl: 'Federaal eHealth-platform: verifieert eID, Therapeutische Relatie, IC en SumEHR.',
      en: 'Federal eHealth Platform: manages eID, Therapeutic Link, IC, and SumEHR.',
    },
  },
  ehealth_hub: {
    x: 322,
    y: 404,
    w: 192,
    h: 52,
    icon: 'cloud',
    label: 'Vlaamse eHealth Hub',
    sublabel: 'XDS.b · XDS-I.b · PIXm',
    kind: 'external',
    roleDesc: {
      nl: 'Vlaams Ziekenhuisnetwerk Hub: indexeert verslagen & KOS-beeldmanifesten op INSZ.',
      en: 'Flemish Hospital Network Hub: indexes reports & KOS imaging manifests by INSZ.',
    },
  },

  // Zone 5: Hospital 2 (x=10..430, y=456..654, divider x=312)
  h2_spoed: {
    x: 91,
    y: 524,
    w: 134,
    h: 56,
    icon: 'cross',
    label: 'Spoed (ED)',
    sublabel: 'Intake',
    kind: 'room',
    roleDesc: {
      nl: 'Spoedgevallendienst: vangt flauwgevallen patiënt op en raadpleegt eHealth Hub.',
      en: 'Emergency Department: admits fainted patient and queries eHealth Hub.',
    },
  },
  h2_diag: {
    x: 237,
    y: 524,
    w: 134,
    h: 56,
    icon: 'pulse',
    label: 'Lab / ECG / Echo',
    sublabel: 'Spoed Bay',
    kind: 'room',
    roleDesc: {
      nl: 'Spoeddiagnostiek: Troponine-I, 12-lead ECG en EchoPAC hartechografie.',
      en: 'ED diagnostics: Troponin-I, 12-lead ECG, and EchoPAC cardiac ultrasound.',
    },
  },
  h2_ward: {
    x: 91,
    y: 598,
    w: 134,
    h: 56,
    icon: 'bed',
    label: 'Cardio 412',
    sublabel: 'Verpleging',
    kind: 'room',
    roleDesc: {
      nl: 'Verpleegafdeling Cardiologie Kamer 412: post-operatieve monitoring en ontslag.',
      en: 'Cardiology Ward Room 412: post-op monitoring and discharge.',
    },
  },
  h2_or: {
    x: 237,
    y: 598,
    w: 134,
    h: 56,
    icon: 'video',
    label: 'Digital OR 4',
    sublabel: 'AZM_OR04_HUB',
    kind: 'room',
    roleDesc: {
      nl: 'Digitale Operatiezaal: endoscopische verwijdering splinter + H.264 video capture.',
      en: 'Digital Operating Room: endoscopic splinter removal + H.264 video capture.',
    },
  },
  h2_emr: {
    x: 371,
    y: 512,
    w: 98,
    h: 42,
    icon: 'server',
    label: 'Hosp2 EMR',
    sublabel: 'XDS Consumer',
    kind: 'server',
    roleDesc: {
      nl: 'Ziekenhuis 2 EPD: haalt via PIXm & XDS.b externe dossiers op.',
      en: 'Hospital 2 EMR: retrieves external histories via PIXm & XDS.b.',
    },
  },
  h2_lis: {
    x: 371,
    y: 564,
    w: 98,
    h: 42,
    icon: 'flask',
    label: 'LIS (Labo)',
    sublabel: 'HL7 ORM/ORU',
    kind: 'server',
    roleDesc: {
      nl: 'Laboratorium Informatie Systeem: verwerkt bloedanalyses en stuurt ORU^R01.',
      en: 'Laboratory Information System: processes blood panels and sends ORU^R01.',
    },
  },
  h2_pacs: {
    x: 371,
    y: 616,
    w: 98,
    h: 42,
    icon: 'database',
    label: 'Hosp2 PACS',
    sublabel: 'AZM_PROD_PACS',
    kind: 'server',
    roleDesc: {
      nl: 'Ziekenhuis 2 PACS: archiveert ECG, EchoPAC en Digital OR H.264 video.',
      en: 'Hospital 2 PACS: stores ECG, EchoPAC, and Digital OR H.264 video.',
    },
  },
};

const PROTOCOL_COLOR_DARK: Record<ProtocolType, string> = {
  hl7v2: '#10b981', // Green
  dicom: '#38bdf8', // Blue
  fhir: '#a855f7', // Purple
  xds: '#f97316', // Orange
};

const PROTOCOL_COLOR_PROJECTOR: Record<ProtocolType, string> = {
  hl7v2: '#059669',
  dicom: '#0284c7',
  fhir: '#7c3aed',
  xds: '#ea580c',
};

function quadPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  tNorm: number
) {
  const u = 1 - tNorm;
  return {
    x: u * u * p0.x + 2 * u * tNorm * p1.x + tNorm * tNorm * p2.x,
    y: u * u * p0.y + 2 * u * tNorm * p1.y + tNorm * tNorm * p2.y,
  };
}

function getCurveControl(from: NodeCoord, to: NodeCoord) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const offset = Math.min(48, Math.max(18, len * 0.2));
  return {
    cx: mx - (dy / len) * offset,
    cy: my + (dx / len) * offset,
  };
}

function renderNodeIcon(kind: NodeIconKind, cx: number, cy: number, color: string) {
  const common = {
    stroke: color,
    strokeWidth: 1.35,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <g transform={`translate(${cx}, ${cy})`} {...common}>
      {kind === 'wrench' && (
        <path d="M 4 -4 A 3.5 3.5 0 0 0 -1 -1 L -5 3 A 1.4 1.4 0 0 0 -3 5 L 1 1 A 3.5 3.5 0 0 0 4 -4 Z" />
      )}
      {kind === 'home' && (
        <>
          <path d="M -5.5 0 L 0 -5 L 5.5 0" />
          <path d="M -4 -0.5 V 5 H 4 V -0.5" />
        </>
      )}
      {kind === 'phone' && (
        <>
          <rect x="-3.5" y="-5.5" width="7" height="11" rx="1.3" />
          <line x1="-1" y1="3.5" x2="1" y2="3.5" />
        </>
      )}
      {kind === 'stethoscope' && (
        <>
          <path d="M -4 -5 V -1 A 3.5 3.5 0 0 0 3 -1 V -5" />
          <path d="M -0.5 2.5 V 4.5 A 2 2 0 0 0 3.5 4.5 V 2" />
          <circle cx="3.5" cy="1" r="1.2" />
        </>
      )}
      {kind === 'idcard' && (
        <>
          <rect x="-6" y="-4" width="12" height="8" rx="1.2" />
          <circle cx="-2.5" cy="-0.5" r="1.3" />
          <line x1="1" y1="-1.5" x2="4" y2="-1.5" />
          <line x1="1" y1="1.5" x2="4" y2="1.5" />
        </>
      )}
      {kind === 'eye' && (
        <>
          <path d="M -6.5 0 Q 0 -5 6.5 0 Q 0 5 -6.5 0 Z" />
          <circle cx="0" cy="0" r="1.8" />
        </>
      )}
      {kind === 'desk' && (
        <>
          <circle cx="0" cy="-3.2" r="2" />
          <path d="M -5.5 4.5 V 1.5 H 5.5 V 4.5" />
          <line x1="-6.5" y1="1.5" x2="6.5" y2="1.5" />
        </>
      )}
      {kind === 'xray' && (
        <>
          <rect x="-5" y="-5.5" width="10" height="11" rx="1" />
          <line x1="0" y1="-3" x2="0" y2="3.5" />
          <line x1="-2.5" y1="-1" x2="2.5" y2="-1" />
          <line x1="-2.5" y1="1.5" x2="2.5" y2="1.5" />
        </>
      )}
      {kind === 'magnet' && (
        <>
          <path d="M -4 -4.5 V 1 A 4 4 0 0 0 4 1 V -4.5" />
          <line x1="-4" y1="-2" x2="-2" y2="-2" />
          <line x1="2" y1="-2" x2="4" y2="-2" />
        </>
      )}
      {kind === 'ct' && (
        <>
          <circle cx="0" cy="0" r="5" />
          <circle cx="0" cy="0" r="2.2" />
          <line x1="-6" y1="5" x2="6" y2="5" />
        </>
      )}
      {kind === 'server' && (
        <>
          <rect x="-5.5" y="-5" width="11" height="4" rx="0.8" />
          <rect x="-5.5" y="1" width="11" height="4" rx="0.8" />
          <circle cx="-3" cy="-3" r="0.6" fill={color} />
          <circle cx="-3" cy="3" r="0.6" fill={color} />
        </>
      )}
      {kind === 'list' && (
        <>
          <line x1="-4.5" y1="-3" x2="5" y2="-3" />
          <line x1="-4.5" y1="0" x2="5" y2="0" />
          <line x1="-4.5" y1="3" x2="5" y2="3" />
        </>
      )}
      {kind === 'database' && (
        <>
          <ellipse cx="0" cy="-3.5" rx="5" ry="1.8" />
          <path d="M -5 -3.5 V 3.5 C -5 4.5 5 4.5 5 3.5 V -3.5" />
          <path d="M -5 0 C -5 1 5 1 5 0" />
        </>
      )}
      {kind === 'bridge' && (
        <>
          <circle cx="-4" cy="0" r="1.7" />
          <circle cx="4" cy="0" r="1.7" />
          <path d="M -2.2 0 H 2.2 M 0.8 -1.8 L 2.6 0 L 0.8 1.8" />
        </>
      )}
      {kind === 'shield' && (
        <>
          <path d="M 0 -5.5 L 5 -3.5 V 0.5 C 5 3.2 2.6 5 0 6 C -2.6 5 -5 3.2 -5 0.5 V -3.5 Z" />
          <path d="M -2 0.2 L -0.4 1.8 L 2.5 -1.4" />
        </>
      )}
      {kind === 'cloud' && (
        <path d="M -3.5 4 H 3.8 A 2.6 2.6 0 0 0 4.2 -1 A 3.6 3.6 0 0 0 -2.6 -2 A 2.8 2.8 0 0 0 -3.5 4 Z" />
      )}
      {kind === 'cross' && (
        <>
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="2" />
          <line x1="0" y1="-3" x2="0" y2="3" />
          <line x1="-3" y1="0" x2="3" y2="0" />
        </>
      )}
      {kind === 'pulse' && (
        <path d="M -6.5 0 H -3.5 L -1.8 -4 L 0.6 4 L 2.5 -1.5 L 4 0 H 6.5" />
      )}
      {kind === 'bed' && (
        <>
          <path d="M -6 4 V -2 M -6 1 H 6 V 4" />
          <rect x="-4.5" y="-2" width="3" height="2" rx="0.5" />
          <path d="M -1 0.5 H 5.5" />
        </>
      )}
      {kind === 'video' && (
        <>
          <rect x="-6" y="-3.5" width="8" height="7" rx="1.2" />
          <polygon points="2.5,-1.8 6,-3.5 6,3.5 2.5,1.8" />
        </>
      )}
      {kind === 'flask' && (
        <>
          <path d="M -1.8 -5 V -1.5 L -5 4 A 1 1 0 0 0 -4.2 5.2 H 4.2 A 1 1 0 0 0 5 4 L 1.8 -1.5 V -5" />
          <line x1="-2.5" y1="-5" x2="2.5" y2="-5" />
        </>
      )}
    </g>
  );
}

export const NetworkMap: React.FC = () => {
  const { state, currentStep, currentStepDef, packetAnimations, lang, theme } = useJourney();
  const isProjector = theme === 'projector';
  const packetPalette = isProjector ? PROTOCOL_COLOR_PROJECTOR : PROTOCOL_COLOR_DARK;
  const [selectedNode, setSelectedNode] = useState<MapNodeId | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const activePatientNode = NODE_COORDS[currentStepDef.patientNode];
  const activeZone: 'home' | 'gp' | 'uzl' | 'ehealth' | 'h2' =
    currentStepDef.patientNode.startsWith('home_') || currentStepDef.patientNode === 'patient_phone'
      ? 'home'
      : currentStepDef.patientNode === 'gp_practice'
      ? 'gp'
      : currentStepDef.patientNode.startsWith('uzl_')
      ? 'uzl'
      : currentStepDef.patientNode.startsWith('ehealth_')
      ? 'ehealth'
      : 'h2';
  const initials = `${state.patient.firstName.charAt(0) || 'P'}${
    state.patient.lastName.charAt(0) || 'T'
  }`.toUpperCase();

  const hasActiveAnimations = packetAnimations.length > 0;

  useEffect(() => {
    if (!hasActiveAnimations) return;
    let raf = 0;
    const tick = () => {
      setNowMs(Date.now());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasActiveAnimations, packetAnimations]);

  const renderedPackets = useMemo(() => {
    const duration = 1500;
    return packetAnimations
      .map((pkt) => {
        const elapsed = nowMs - pkt.createdAt;
        if (elapsed < 0 || elapsed > duration + 450) return null;
        const progress = Math.min(1, Math.max(0, elapsed / duration));
        const from = NODE_COORDS[pkt.fromNode];
        const to = NODE_COORDS[pkt.toNode];
        if (!from || !to) return null;
        const ctrl = getCurveControl(from, to);
        const pos = quadPoint(from, { x: ctrl.cx, y: ctrl.cy }, to, progress);
        return {
          ...pkt,
          from,
          to,
          ctrl,
          pos,
          color: packetPalette[pkt.protocol],
          opacity: elapsed > duration ? Math.max(0, 1 - (elapsed - duration) / 450) : 1,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [packetAnimations, nowMs, packetPalette]);

  const selectedNodeInfo = selectedNode ? NODE_COORDS[selectedNode] : null;

  return (
    <section className="flex flex-col h-full bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-950/80">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            {t(lang, 'mapTitle')}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
          <Radio className="w-2.5 h-2.5 text-slate-400" />
          LIVE
        </span>
      </div>

      {/* Active Location Banner */}
      <div className="shrink-0 px-3 py-1.5 bg-slate-950/70 border-b border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-200 font-medium truncate">
          📍 {currentStepDef.locationLabel[lang]}
        </span>
        {state.clinical.metalAlertFlag && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/50 text-rose-200 text-[10px] font-bold shrink-0">
            <ShieldAlert className="w-3 h-3" />
            MRI BLOCKED
          </span>
        )}
      </div>

      {/* SVG Map Canvas */}
      <div className="flex-1 min-h-0 p-2 flex flex-col justify-between overflow-y-auto">
        <svg
          viewBox="0 0 440 666"
          className="w-full h-auto max-h-full select-none"
          aria-label="Belgian Healthcare Patient & Network Map"
        >
          <defs>
            <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id="arrowBypass"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
            <marker
              id="arrowAmbulance"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
            </marker>
          </defs>

          {/* Zone 1: Home / Workshop */}
          <rect
            x="10"
            y="10"
            width="298"
            height="92"
            rx="10"
            fill={isProjector ? (activeZone === 'home' ? '#ffffff' : '#f1f5f9') : '#0b1120'}
            stroke={
              isProjector
                ? activeZone === 'home'
                  ? '#0f172a'
                  : '#94a3b8'
                : activeZone === 'home'
                ? '#475569'
                : '#1e293b'
            }
            strokeWidth={activeZone === 'home' ? (isProjector ? 2 : 1.5) : 1.1}
          />
          <text
            x="20"
            y="26"
            fill={
              isProjector
                ? activeZone === 'home'
                  ? '#020617'
                  : '#475569'
                : activeZone === 'home'
                ? '#e2e8f0'
                : '#64748b'
            }
            fontSize="9.5"
            fontWeight="700"
          >
            {t(lang, 'zoneHome').toUpperCase()}
          </text>

          {/* Zone 2: GP Practice */}
          <rect
            x="316"
            y="10"
            width="114"
            height="92"
            rx="10"
            fill={isProjector ? (activeZone === 'gp' ? '#ffffff' : '#f1f5f9') : '#0b1120'}
            stroke={
              isProjector
                ? activeZone === 'gp'
                  ? '#0f172a'
                  : '#94a3b8'
                : activeZone === 'gp'
                ? '#475569'
                : '#1e293b'
            }
            strokeWidth={activeZone === 'gp' ? (isProjector ? 2 : 1.5) : 1.1}
          />
          <text
            x="325"
            y="26"
            fill={
              isProjector
                ? activeZone === 'gp'
                  ? '#020617'
                  : '#475569'
                : activeZone === 'gp'
                ? '#e2e8f0'
                : '#64748b'
            }
            fontSize="9.5"
            fontWeight="700"
          >
            {t(lang, 'zoneGp').toUpperCase()}
          </text>

          {/* Zone 3: Hospital 1 - UZ Leuven */}
          <rect
            x="10"
            y="114"
            width="420"
            height="222"
            rx="12"
            fill={isProjector ? (activeZone === 'uzl' ? '#ffffff' : '#f1f5f9') : '#0b1120'}
            stroke={
              isProjector
                ? activeZone === 'uzl'
                  ? '#0f172a'
                  : '#94a3b8'
                : activeZone === 'uzl'
                ? '#475569'
                : '#1e293b'
            }
            strokeWidth={activeZone === 'uzl' ? (isProjector ? 2 : 1.5) : 1.1}
          />
          <text
            x="20"
            y="131"
            fill={
              isProjector
                ? activeZone === 'uzl'
                  ? '#020617'
                  : '#475569'
                : activeZone === 'uzl'
                ? '#e2e8f0'
                : '#64748b'
            }
            fontSize="10"
            fontWeight="800"
          >
            {t(lang, 'zoneUzl').toUpperCase()}
          </text>
          <line
            x1="320"
            y1="136"
            x2="320"
            y2="326"
            stroke={isProjector ? '#cbd5e1' : '#1e293b'}
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text x="329" y="136" fill={isProjector ? '#475569' : '#475569'} fontSize="8" fontWeight="700">
            IT / PACS / RIS
          </text>

          {/* Zone 4: Belgian eHealth Cloud */}
          <rect
            x="10"
            y="348"
            width="420"
            height="96"
            rx="12"
            fill={isProjector ? (activeZone === 'ehealth' ? '#ffffff' : '#f1f5f9') : '#0b1120'}
            stroke={
              isProjector
                ? activeZone === 'ehealth'
                  ? '#0f172a'
                  : '#94a3b8'
                : activeZone === 'ehealth'
                ? '#475569'
                : '#1e293b'
            }
            strokeWidth={activeZone === 'ehealth' ? (isProjector ? 2 : 1.5) : 1.1}
            strokeDasharray="5 3"
          />
          <text
            x="20"
            y="365"
            fill={
              isProjector
                ? activeZone === 'ehealth'
                  ? '#020617'
                  : '#475569'
                : activeZone === 'ehealth'
                ? '#e2e8f0'
                : '#64748b'
            }
            fontSize="10"
            fontWeight="800"
          >
            {t(lang, 'zoneEhealth').toUpperCase()}
          </text>

          {/* Zone 5: Hospital 2 */}
          <rect
            x="10"
            y="456"
            width="420"
            height="198"
            rx="12"
            fill={isProjector ? (activeZone === 'h2' ? '#ffffff' : '#f1f5f9') : '#0b1120'}
            stroke={
              isProjector
                ? activeZone === 'h2'
                  ? '#0f172a'
                  : '#94a3b8'
                : activeZone === 'h2'
                ? '#475569'
                : '#1e293b'
            }
            strokeWidth={activeZone === 'h2' ? (isProjector ? 2 : 1.5) : 1.1}
          />
          <text
            x="20"
            y="474"
            fill={
              isProjector
                ? activeZone === 'h2'
                  ? '#020617'
                  : '#475569'
                : activeZone === 'h2'
                ? '#e2e8f0'
                : '#64748b'
            }
            fontSize="10"
            fontWeight="800"
          >
            {`${t(lang, 'zoneH2')} ${state.clinical.hospital2Name}`.toUpperCase()}
          </text>
          <line
            x1="312"
            y1="478"
            x2="312"
            y2="642"
            stroke={isProjector ? '#cbd5e1' : '#1e293b'}
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text x="322" y="479" fill="#475569" fontSize="8" fontWeight="700">
            IT / LIS / PACS
          </text>

          {/* Static Backbone Connections */}
          <g
            stroke={isProjector ? '#cbd5e1' : '#334155'}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity={isProjector ? 0.9 : 0.45}
          >
            <line x1="375" y1="304" x2="322" y2="378" />
            <line x1="375" y1="166" x2="118" y2="378" />
            <line x1="371" y1="512" x2="322" y2="430" />
            <line x1="254" y1="92" x2="375" y2="284" />
            <line x1="373" y1="92" x2="118" y2="378" />
          </g>

          {/* Step 12 Bypass Path (skipping Main Reception straight to Rad Desk) */}
          {currentStep === 12 && (
            <path
              d="M 66 144 Q 166 122 266 144"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeDasharray="5 4"
              className="dash-flow"
              markerEnd="url(#arrowBypass)"
            />
          )}

          {/* Step 6 Ambulance Route */}
          {currentStep === 6 && (
            <path
              d="M 158 92 Q 16 300 91 492"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              className="dash-flow"
              markerEnd="url(#arrowAmbulance)"
            />
          )}

          {/* Render All System & Room Nodes */}
          {(Object.keys(NODE_COORDS) as MapNodeId[]).map((nodeId) => {
            const node = NODE_COORDS[nodeId];
            const isPatientHere = currentStepDef.patientNode === nodeId;
            const isMriBlocked =
              nodeId === 'uzl_mri' && (state.clinical.metalAlertFlag || currentStep >= 13);
            const isSelected = selectedNode === nodeId;

            const fill = isMriBlocked
              ? isProjector
                ? '#fee2e2'
                : '#2a0f14'
              : isPatientHere
              ? isProjector
                ? '#0f172a'
                : '#172033'
              : isProjector
              ? '#ffffff'
              : '#0f172a';

            const stroke = isSelected
              ? isProjector
                ? '#0284c7'
                : '#cbd5e1'
              : isMriBlocked
              ? '#dc2626'
              : isPatientHere
              ? isProjector
                ? '#0284c7'
                : '#e2e8f0'
              : isProjector
              ? '#64748b'
              : '#263245';

            const iconColor = isMriBlocked
              ? isProjector
                ? '#991b1b'
                : '#fca5a5'
              : isPatientHere
              ? '#ffffff'
              : isProjector
              ? '#334155'
              : '#64748b';

            const titleColor = isMriBlocked
              ? isProjector
                ? '#7f1d1d'
                : '#fecaca'
              : isPatientHere
              ? '#ffffff'
              : isProjector
              ? '#0f172a'
              : '#cbd5e1';

            const subColor = isMriBlocked
              ? isProjector
                ? '#991b1b'
                : '#fca5a5'
              : isPatientHere
              ? '#e2e8f0'
              : isProjector
              ? '#475569'
              : '#64748b';

            const displaySublabel =
              nodeId === 'uzl_mri' && isMriBlocked ? 'GEBLOKKEERD' : node.sublabel;

            const isServer = node.kind === 'server';

            return (
              <g
                key={nodeId}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(isSelected ? null : nodeId)}
                className="cursor-pointer"
              >
                <rect
                  x={-node.w / 2}
                  y={-node.h / 2}
                  width={node.w}
                  height={node.h}
                  rx="7"
                  fill={fill}
                  fillOpacity="0.98"
                  stroke={stroke}
                  strokeWidth={isPatientHere || isSelected || isMriBlocked ? (isProjector ? 2.2 : 1.8) : 1.15}
                />

                {isServer ? (
                  <>
                    {renderNodeIcon(node.icon, -node.w / 2 + 13, 0, iconColor)}
                    <text
                      x={-node.w / 2 + 25}
                      y={-3}
                      textAnchor="start"
                      fill={titleColor}
                      fontSize="9"
                      fontWeight={isPatientHere ? '700' : '600'}
                    >
                      {node.label}
                    </text>
                    {displaySublabel && (
                      <text
                        x={-node.w / 2 + 25}
                        y={9}
                        textAnchor="start"
                        fill={subColor}
                        fontSize="7.2"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {displaySublabel}
                      </text>
                    )}
                  </>
                ) : (
                  <>
                    {renderNodeIcon(node.icon, 0, -14, iconColor)}
                    <text
                      y={5}
                      textAnchor="middle"
                      fill={titleColor}
                      fontSize="9.2"
                      fontWeight={isPatientHere ? '700' : '600'}
                    >
                      {node.label}
                    </text>
                    {displaySublabel && (
                      <text
                        y={17}
                        textAnchor="middle"
                        fill={subColor}
                        fontSize="7.4"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {displaySublabel}
                      </text>
                    )}
                  </>
                )}
              </g>
            );
          })}

          {/* Animated Protocol Packet Trails & Dots */}
          {renderedPackets.map((pkt) => (
            <g key={pkt.id} opacity={pkt.opacity}>
              <path
                d={`M ${pkt.from.x} ${pkt.from.y} Q ${pkt.ctrl.cx} ${pkt.ctrl.cy} ${pkt.to.x} ${pkt.to.y}`}
                fill="none"
                stroke={pkt.color}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                opacity="0.7"
              />
              <circle
                cx={pkt.pos.x}
                cy={pkt.pos.y}
                r="7"
                fill={pkt.color}
                opacity="0.28"
                filter="url(#glow)"
              />
              <circle
                cx={pkt.pos.x}
                cy={pkt.pos.y}
                r="4.2"
                fill={pkt.color}
                stroke="#ffffff"
                strokeWidth="1.2"
              />
              <rect
                x={pkt.pos.x - 24}
                y={pkt.pos.y - 20}
                width="48"
                height="13"
                rx="4"
                fill={isProjector ? '#ffffff' : '#020617'}
                stroke={pkt.color}
                strokeWidth={isProjector ? '1.2' : '0.9'}
              />
              <text
                x={pkt.pos.x}
                y={pkt.pos.y - 11}
                textAnchor="middle"
                fill={isProjector ? '#0f172a' : '#f8fafc'}
                fontSize="7"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {pkt.label.slice(0, 9)}
              </text>
            </g>
          ))}

          {/* Animated Patient Avatar (top-right corner badge so text/icons stay unobstructed) */}
          <g
            style={{
              transform: `translate(${activePatientNode.x + activePatientNode.w / 2 - 4}px, ${
                activePatientNode.y - activePatientNode.h / 2 + 2
              }px)`,
              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <circle
              cx="0"
              cy="0"
              r="12.5"
              fill={isProjector ? '#0284c7' : '#38bdf8'}
              className="avatar-pulse"
            />
            <circle
              cx="0"
              cy="0"
              r="9.5"
              fill={isProjector ? '#0284c7' : '#38bdf8'}
              stroke="#ffffff"
              strokeWidth="2"
              filter="url(#glow)"
            />
            <text
              x="0"
              y="3.2"
              textAnchor="middle"
              fill={isProjector ? '#ffffff' : '#082f49'}
              fontSize="8.2"
              fontWeight="800"
            >
              {initials}
            </text>
          </g>
        </svg>

        {/* Clicked Node Info Popover */}
        {selectedNodeInfo && (
          <div className="mt-1.5 rounded-lg bg-slate-950/90 border border-slate-700 px-2.5 py-2 text-[11px] flex items-start justify-between gap-2">
            <div>
              <div className="font-bold text-white">
                {selectedNodeInfo.label}{' '}
                <span className="font-mono text-slate-400 font-normal">
                  ({selectedNodeInfo.sublabel})
                </span>
              </div>
              <p className="text-slate-300 mt-0.5">{selectedNodeInfo.roleDesc[lang]}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="text-slate-500 hover:text-white text-xs px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Protocol Legend */}
      <div className="shrink-0 px-3 py-2 border-t border-slate-800 bg-slate-950/90 grid grid-cols-2 gap-1.5 text-[10px] font-medium text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          HL7v2 (ADT / ORM / ORU)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          DICOM DIMSE (C-FIND/STORE)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-purple-500" />
          FHIR / DICOMweb (REST)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          IHE XDS.b / PIXm / KMEHR
        </div>
      </div>
    </section>
  );
};
