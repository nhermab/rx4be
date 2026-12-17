import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, Radio, ShieldAlert } from 'lucide-react';
import { t } from '../data/i18n';
import { useJourney } from '../context/JourneyContext';
import { MapNodeId, ProtocolType } from '../types/journey';

interface NodeCoord {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  kind: 'room' | 'server' | 'external';
  roleDesc: { nl: string; en: string };
}

const NODE_COORDS: Record<MapNodeId, NodeCoord> = {
  // Zone 1: Home
  home_workshop: {
    x: 68,
    y: 58,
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
    y: 58,
    label: 'Thuis',
    sublabel: 'Herstel',
    kind: 'room',
    roleDesc: {
      nl: 'Woonkamer: patiënt rust uit, valt flauw in Stap 6, en herstelt later.',
      en: 'Home living room: patient rests, faints in Step 6, and recovers.',
    },
  },
  patient_phone: {
    x: 248,
    y: 58,
    label: 'Smartphone',
    sublabel: 'mynexuzhealth',
    kind: 'external',
    roleDesc: {
      nl: 'mynexuzhealth app: bekijkt RX/OK-video via DICOMweb en boekt via FHIR.',
      en: 'mynexuzhealth app: views RX/OR video via DICOMweb and books via FHIR.',
    },
  },

  // Zone 2: GP Practice
  gp_practice: {
    x: 348,
    y: 58,
    label: 'Huisarts',
    sublabel: 'CareConnect / PACSonWEB',
    kind: 'external',
    roleDesc: {
      nl: 'Huisartsenpraktijk: beheert SumEHR op Vitalink en bekijkt beelden via PACSonWEB.',
      en: 'GP practice: publishes SumEHR to Vitalink and views studies via PACSonWEB.',
    },
  },

  // Zone 3: Hospital 1 - UZ Leuven (Rooms top row & middle, Servers bottom)
  uzl_reg: {
    x: 62,
    y: 168,
    label: 'Inschrijvingen',
    sublabel: 'eID + IC',
    kind: 'room',
    roleDesc: {
      nl: 'Hoofdingang UZ Leuven: leest eID-chip en registreert eHealth Informed Consent.',
      en: 'UZ Leuven main desk: reads Belgian eID and registers eHealth Informed Consent.',
    },
  },
  uzl_ophth: {
    x: 154,
    y: 168,
    label: 'Oogheelkunde',
    sublabel: 'Companion',
    kind: 'room',
    roleDesc: {
      nl: 'Raadpleging Oogheelkunde: neemt oogfoto (STOW-RS) en plaatst RX-order.',
      en: 'Ophthalmology clinic: captures eye photo (STOW-RS) and places RX order.',
    },
  },
  uzl_rad_desk: {
    x: 254,
    y: 168,
    label: 'Rad. Balie',
    sublabel: 'Route 214',
    kind: 'room',
    roleDesc: {
      nl: 'Radiologie Onthaal (Route 214): Safety catch MRI → CT in Stap 13.',
      en: 'Radiology Reception (Route 214): Safety catch MRI → CT in Step 13.',
    },
  },
  uzl_rx: {
    x: 62,
    y: 235,
    label: 'RX Zaal 2',
    sublabel: 'UZL_RX_RM02',
    kind: 'room',
    roleDesc: {
      nl: 'Digitale Röntgenzaal 2: MWL C-FIND + DX C-STORE.',
      en: 'Digital X-Ray Room 2: MWL C-FIND + DX C-STORE.',
    },
  },
  uzl_mri: {
    x: 154,
    y: 235,
    label: 'MRI 3T',
    sublabel: 'GEBLOKKEERD',
    kind: 'room',
    roleDesc: {
      nl: '3-Tesla MRI: geblokkeerd wegens metaalsplinter contra-indicatie!',
      en: '3-Tesla MRI: blocked due to metallic splinter contraindication!',
    },
  },
  uzl_ct: {
    x: 254,
    y: 235,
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
    x: 356,
    y: 158,
    label: 'KWS (HIS)',
    sublabel: 'EMR',
    kind: 'server',
    roleDesc: {
      nl: 'Klinisch Werkstation (KWS): centraal ziekenhuisinformatiesysteem & orderbeheer.',
      en: 'Clinical Workstation (KWS): core hospital EMR & order entry.',
    },
  },
  uzl_ris: {
    x: 356,
    y: 204,
    label: 'RIS / MWL',
    sublabel: 'UZL_RIS_MWL',
    kind: 'server',
    roleDesc: {
      nl: 'Radiologie Informatie Systeem: beheert AccessionNumbers, MWL en verslagen.',
      en: 'Radiology Information System: manages AccessionNumbers, MWL, and reports.',
    },
  },
  uzl_pacs: {
    x: 356,
    y: 250,
    label: 'PACS',
    sublabel: 'DIMSE/WADO',
    kind: 'server',
    roleDesc: {
      nl: 'UZ Leuven PACS: archief voor DX, CT, XC en DICOMweb / C-MOVE.',
      en: 'UZ Leuven PACS: archive for DX, CT, XC, DICOMweb, and C-MOVE.',
    },
  },
  uzl_fhir: {
    x: 356,
    y: 296,
    label: 'FHIR / Mirth',
    sublabel: 'Gateway',
    kind: 'server',
    roleDesc: {
      nl: 'FHIR REST API & Mirth Connect: vertaalt app-calls naar HL7v2.',
      en: 'FHIR REST API & Mirth Connect: translates mobile calls into HL7v2.',
    },
  },

  // Zone 4: Belgian eHealth Cloud
  ehealth_platform: {
    x: 118,
    y: 392,
    label: 'eHealth Platform',
    sublabel: 'eID / IC / Vitalink',
    kind: 'external',
    roleDesc: {
      nl: 'Federaal eHealth-platform: verifieert eID, Therapeutische Relatie, IC en SumEHR.',
      en: 'Federal eHealth Platform: manages eID, Therapeutic Link, IC, and SumEHR.',
    },
  },
  ehealth_hub: {
    x: 295,
    y: 392,
    label: 'Vlaamse eHealth Hub',
    sublabel: 'XDS.b / XDS-I.b / PIXm',
    kind: 'external',
    roleDesc: {
      nl: 'Vlaams Ziekenhuisnetwerk Hub: indexeert verslagen & KOS-beeldmanifesten op INSZ.',
      en: 'Flemish Hospital Network Hub: indexes reports & KOS imaging manifests by INSZ.',
    },
  },

  // Zone 5: Hospital 2
  h2_spoed: {
    x: 68,
    y: 518,
    label: 'Spoed (ED)',
    sublabel: 'Intake',
    kind: 'room',
    roleDesc: {
      nl: 'Spoedgevallendienst: vangt flauwgevallen patiënt op en raadpleegt eHealth Hub.',
      en: 'Emergency Department: admits fainted patient and queries eHealth Hub.',
    },
  },
  h2_diag: {
    x: 170,
    y: 518,
    label: 'Lab/ECG/Echo',
    sublabel: 'Spoed Bay',
    kind: 'room',
    roleDesc: {
      nl: 'Spoeddiagnostiek: Troponine-I, 12-lead ECG en EchoPAC hartechografie.',
      en: 'ED diagnostics: Troponin-I, 12-lead ECG, and EchoPAC cardiac ultrasound.',
    },
  },
  h2_or: {
    x: 170,
    y: 590,
    label: 'Digital OR 4',
    sublabel: 'AZM_OR04_HUB',
    kind: 'room',
    roleDesc: {
      nl: 'Digitale Operatiezaal: endoscopische verwijdering splinter + H.264 video capture.',
      en: 'Digital Operating Room: endoscopic splinter removal + H.264 video capture.',
    },
  },
  h2_ward: {
    x: 68,
    y: 590,
    label: 'Cardio 412',
    sublabel: 'Verpleging',
    kind: 'room',
    roleDesc: {
      nl: 'Verpleegafdeling Cardiologie Kamer 412: post-operatieve monitoring en ontslag.',
      en: 'Cardiology Ward Room 412: post-op monitoring and discharge.',
    },
  },
  h2_emr: {
    x: 344,
    y: 514,
    label: 'Hosp2 EMR',
    sublabel: 'XDS Consumer',
    kind: 'server',
    roleDesc: {
      nl: 'Ziekenhuis 2 EPD: haalt via PIXm & XDS.b externe dossiers op.',
      en: 'Hospital 2 EMR: retrieves external histories via PIXm & XDS.b.',
    },
  },
  h2_lis: {
    x: 344,
    y: 560,
    label: 'LIS (Labo)',
    sublabel: 'HL7 ORM/ORU',
    kind: 'server',
    roleDesc: {
      nl: 'Laboratorium Informatie Systeem: verwerkt bloedanalyses en stuurt ORU^R01.',
      en: 'Laboratory Information System: processes blood panels and sends ORU^R01.',
    },
  },
  h2_pacs: {
    x: 344,
    y: 606,
    label: 'Hosp2 PACS',
    sublabel: 'AZM_PROD_PACS',
    kind: 'server',
    roleDesc: {
      nl: 'Ziekenhuis 2 PACS: archiveert ECG, EchoPAC en Digital OR H.264 video.',
      en: 'Hospital 2 PACS: stores ECG, EchoPAC, and Digital OR H.264 video.',
    },
  },
};

const PROTOCOL_COLOR: Record<ProtocolType, string> = {
  hl7v2: '#10b981', // Green
  dicom: '#38bdf8', // Blue
  fhir: '#a855f7', // Purple
  xds: '#f97316', // Orange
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

export const NetworkMap: React.FC = () => {
  const { state, currentStep, currentStepDef, packetAnimations, lang } = useJourney();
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
          color: PROTOCOL_COLOR[pkt.protocol],
          opacity: elapsed > duration ? Math.max(0, 1 - (elapsed - duration) / 450) : 1,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [packetAnimations, nowMs]);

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
          viewBox="0 0 420 650"
          className="w-full h-auto max-h-full select-none"
          aria-label="Belgian Healthcare Patient & Network Map"
        >
          <defs>
            <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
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
            width="284"
            height="86"
            rx="10"
            fill="#0b1120"
            stroke={activeZone === 'home' ? '#475569' : '#1e293b'}
            strokeWidth={activeZone === 'home' ? 1.5 : 1.1}
          />
          <text
            x="20"
            y="25"
            fill={activeZone === 'home' ? '#e2e8f0' : '#64748b'}
            fontSize="9.5"
            fontWeight="700"
          >
            {t(lang, 'zoneHome').toUpperCase()}
          </text>

          {/* Zone 2: GP Practice */}
          <rect
            x="304"
            y="10"
            width="106"
            height="86"
            rx="10"
            fill="#0b1120"
            stroke={activeZone === 'gp' ? '#475569' : '#1e293b'}
            strokeWidth={activeZone === 'gp' ? 1.5 : 1.1}
          />
          <text
            x="313"
            y="25"
            fill={activeZone === 'gp' ? '#e2e8f0' : '#64748b'}
            fontSize="9.5"
            fontWeight="700"
          >
            {t(lang, 'zoneGp').toUpperCase()}
          </text>

          {/* Zone 3: Hospital 1 - UZ Leuven */}
          <rect
            x="10"
            y="108"
            width="400"
            height="218"
            rx="12"
            fill="#0b1120"
            stroke={activeZone === 'uzl' ? '#475569' : '#1e293b'}
            strokeWidth={activeZone === 'uzl' ? 1.5 : 1.1}
          />
          <text
            x="20"
            y="125"
            fill={activeZone === 'uzl' ? '#e2e8f0' : '#64748b'}
            fontSize="10"
            fontWeight="800"
          >
            {t(lang, 'zoneUzl').toUpperCase()}
          </text>
          {/* Subtle divider between Clinical Rooms and IT Servers */}
          <line
            x1="305"
            y1="130"
            x2="305"
            y2="318"
            stroke="#1e293b"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text x="314" y="133" fill="#475569" fontSize="8" fontWeight="700">
            IT / PACS / RIS
          </text>

          {/* Zone 4: Belgian eHealth Cloud */}
          <rect
            x="10"
            y="340"
            width="400"
            height="96"
            rx="12"
            fill="#0b1120"
            stroke={activeZone === 'ehealth' ? '#475569' : '#1e293b'}
            strokeWidth={activeZone === 'ehealth' ? 1.5 : 1.1}
            strokeDasharray="5 3"
          />
          <text
            x="20"
            y="357"
            fill={activeZone === 'ehealth' ? '#e2e8f0' : '#64748b'}
            fontSize="10"
            fontWeight="800"
          >
            {t(lang, 'zoneEhealth').toUpperCase()}
          </text>

          {/* Zone 5: Hospital 2 */}
          <rect
            x="10"
            y="450"
            width="400"
            height="190"
            rx="12"
            fill="#0b1120"
            stroke={activeZone === 'h2' ? '#475569' : '#1e293b'}
            strokeWidth={activeZone === 'h2' ? 1.5 : 1.1}
          />
          <text
            x="20"
            y="468"
            fill={activeZone === 'h2' ? '#e2e8f0' : '#64748b'}
            fontSize="10"
            fontWeight="800"
          >
            {`${t(lang, 'zoneH2')} ${state.clinical.hospital2Name}`.toUpperCase()}
          </text>
          <line
            x1="286"
            y1="472"
            x2="286"
            y2="630"
            stroke="#1e293b"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text x="294" y="476" fill="#475569" fontSize="8" fontWeight="700">
            IT / LIS / PACS
          </text>

          {/* Static Backbone Connections */}
          <g stroke="#334155" strokeWidth="1" strokeDasharray="3 3" opacity="0.55">
            <line x1="356" y1="296" x2="295" y2="392" />
            <line x1="356" y1="158" x2="118" y2="392" />
            <line x1="344" y1="514" x2="295" y2="392" />
            <line x1="248" y1="58" x2="356" y2="296" />
            <line x1="348" y1="58" x2="118" y2="392" />
          </g>

          {/* Step 12 Bypass Path (skipping Main Reception straight to Rad Desk) */}
          {currentStep === 12 && (
            <path
              d="M 62 128 Q 160 112 254 148"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.4"
              strokeDasharray="5 4"
              className="dash-flow"
              markerEnd="url(#arrowBypass)"
            />
          )}

          {/* Step 6 Ambulance Route */}
          {currentStep === 6 && (
            <path
              d="M 158 76 Q 16 290 68 496"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.4"
              strokeDasharray="6 4"
              className="dash-flow"
              markerEnd="url(#arrowAmbulance)"
            />
          )}

          {/* Render All System & Room Nodes */}
          {(Object.keys(NODE_COORDS) as MapNodeId[]).map((nodeId) => {
            const node = NODE_COORDS[nodeId];
            const isPatientHere = currentStepDef.patientNode === nodeId;
            const isMriBlocked = nodeId === 'uzl_mri' && (state.clinical.metalAlertFlag || currentStep >= 13);
            const isSelected = selectedNode === nodeId;

            const boxW = node.kind === 'server' ? 88 : node.kind === 'external' ? 128 : 80;
            const boxH = node.kind === 'server' ? 36 : 42;
            const rectW = nodeId === 'gp_practice' ? 92 : nodeId === 'ehealth_platform' ? 156 : nodeId === 'ehealth_hub' ? 166 : boxW;

            const fill = isMriBlocked
              ? '#2a0f14'
              : isPatientHere
              ? '#172033'
              : '#0f172a';

            const stroke = isSelected
              ? '#cbd5e1'
              : isMriBlocked
              ? '#dc2626'
              : isPatientHere
              ? '#e2e8f0'
              : '#263245';

            return (
              <g
                key={nodeId}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(isSelected ? null : nodeId)}
                className="cursor-pointer"
              >
                <rect
                  x={-rectW / 2}
                  y={-boxH / 2}
                  width={rectW}
                  height={boxH}
                  rx="7"
                  fill={fill}
                  fillOpacity="0.95"
                  stroke={stroke}
                  strokeWidth={isPatientHere || isSelected ? 1.8 : 1}
                />
                <text
                  y={-3}
                  textAnchor="middle"
                  fill={isMriBlocked ? '#fecaca' : isPatientHere ? '#ffffff' : '#94a3b8'}
                  fontSize="9.5"
                  fontWeight={isPatientHere ? '700' : '600'}
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    y={10}
                    textAnchor="middle"
                    fill={isMriBlocked ? '#fca5a5' : isPatientHere ? '#cbd5e1' : '#64748b'}
                    fontSize="7.8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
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
                fill="#020617"
                stroke={pkt.color}
                strokeWidth="0.9"
              />
              <text
                x={pkt.pos.x}
                y={pkt.pos.y - 11}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="7"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {pkt.label.slice(0, 9)}
              </text>
            </g>
          ))}

          {/* Animated Patient Avatar */}
          <g
            style={{
              transform: `translate(${activePatientNode.x - 26}px, ${activePatientNode.y - 16}px)`,
              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <circle cx="0" cy="0" r="14" fill="#38bdf8" className="avatar-pulse" />
            <circle
              cx="0"
              cy="0"
              r="11"
              fill="#38bdf8"
              stroke="#ffffff"
              strokeWidth="2"
              filter="url(#glow)"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fill="#082f49"
              fontSize="9"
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
