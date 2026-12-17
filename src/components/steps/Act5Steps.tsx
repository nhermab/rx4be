import React, { useState } from 'react';
import { Calendar, CheckCircle2, FileText, Film, Image as ImageIcon, Smartphone } from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { formatPatientFullName } from '../../data/defaults';
import { ContinuityValue } from '../ContinuityValue';
import { EndoscopicSurgeryVisual, OrbitXrayVisual } from '../visuals/MedicalVisuals';

export const Step10MynexuzMedia: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const [activeMedia, setActiveMedia] = useState<'none' | 'rx' | 'or'>('none');

  const docsLoaded = isTriggered(10, 'fhir_docref') && isTriggered(10, 'qido_studies');
  const videoStreamed = isTriggered(10, 'wado_video');

  const handleLoadRecords = () => {
    triggerMessages(10, ['fhir_docref', 'qido_studies']);
  };

  const handleStreamMedia = (kind: 'rx' | 'or') => {
    setActiveMedia(kind);
    triggerMessages(10, ['wado_video']);
  };

  return (
    <div className="max-w-lg mx-auto rounded-3xl border-4 border-slate-800 bg-slate-950 p-3.5 shadow-2xl space-y-3 text-xs">
      {/* Phone Status Bar */}
      <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-1.5 font-bold text-white">
          <Smartphone className="w-4 h-4 text-slate-400" />
          <span>mynexuzhealth</span>
        </div>
        <ContinuityValue category="identity" className="font-mono text-[10px]">
          {formatPatientFullName(state.patient)}
        </ContinuityValue>
      </div>

      {/* Load Records */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-2.5 flex items-center justify-between gap-2">
        <div>
          <div className="font-semibold text-white">Mijn Dossier (FHIR MHD + QIDO-RS)</div>
          <div className="text-[11px] text-slate-400">HTTPS · Geen VPN nodig</div>
        </div>
        <button
          type="button"
          onClick={handleLoadRecords}
          className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
            docsLoaded
              ? 'bg-slate-800 border border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          {docsLoaded ? 'Geladen ✓' : lang === 'nl' ? 'Laad Dossier' : 'Load Records'}
        </button>
      </div>

      {docsLoaded && (
        <div className="space-y-2.5">
          {/* Documents */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Verslagen</div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-200">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                RX Schedel &amp; Oogkassen ({state.staff.radiologist})
              </span>
              <span className="text-rose-300 font-semibold">Alert</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-200">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Ontslagbrief Cardiochirurgie ({state.clinical.hospital2Name})
              </span>
              <span className="text-slate-400">PDF</span>
            </div>
          </div>

          {/* Media Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleStreamMedia('rx')}
              className={`py-2 px-2.5 rounded-xl border font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activeMedia === 'rx'
                  ? 'bg-slate-800 border-slate-400 text-white'
                  : !videoStreamed
                  ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Bekijk RX Scan</span>
            </button>
            <button
              type="button"
              onClick={() => handleStreamMedia('or')}
              className={`py-2 px-2.5 rounded-xl border font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activeMedia === 'or'
                  ? 'bg-slate-800 border-slate-400 text-white'
                  : !videoStreamed
                  ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Speel OK-Video</span>
            </button>
          </div>

          {activeMedia === 'rx' && <OrbitXrayVisual showAnnotation />}
          {activeMedia === 'or' && (
            <EndoscopicSurgeryVisual archived codecLabel="WADO-RS HTTPS MP4" />
          )}

          {videoStreamed && activeMedia === 'none' && (
            <div className="text-[11px] text-emerald-300 text-center font-mono">
              ✓ DICOMweb WADO-RS Media Stream Geverifieerd
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Step11BookKneeMri: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const [slot, setSlot] = useState('Morgen 10:30 (20 dec 2026)');
  const booked = isTriggered(11, 'fhir_appt') && isTriggered(11, 'mirth_orm_mri');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
      {/* Mobile App Appointment Wizard */}
      <div className="rounded-3xl border-4 border-slate-800 bg-slate-950 p-3.5 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              mynexuzhealth · Afspraak
            </span>
            <span className="text-[10px] font-mono text-slate-500">FHIR R4</span>
          </div>

          <div className="space-y-2">
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">
              <div className="text-[10px] text-slate-400">Ziekenhuis &amp; Dienst</div>
              <div className="font-semibold text-white">Radiologie UZ Leuven</div>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">
              <div className="text-[10px] text-slate-400">Voorschrift Huisarts</div>
              <div className="font-mono font-bold text-slate-100">MRI_KNEE_R — MRI Knie Rechts</div>
            </div>
            <label className="block space-y-1">
              <span className="text-[10px] text-slate-400">Kies tijdslot</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white"
              >
                <option>Morgen 10:30 (20 dec 2026)</option>
                <option>Morgen 14:15 (20 dec 2026)</option>
              </select>
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={() => triggerMessages(11, ['fhir_appt', 'mirth_orm_mri'])}
          className={`w-full py-2.5 px-3 rounded-xl font-bold cursor-pointer ${
            booked
              ? 'bg-slate-900 border border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          {booked
            ? 'Afspraak Geboekt (FHIR → ORM) ✓'
            : lang === 'nl'
            ? 'Bevestig Afspraak (POST /fhir/Appointment)'
            : 'Confirm Appointment (POST /fhir/Appointment)'}
        </button>
      </div>

      {/* Mirth Connect FHIR -> HL7v2 Translation Card */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-2.5">
        <div className="space-y-2">
          <div className="font-bold text-slate-200">Mirth Connect Translation Bridge</div>
          <p className="text-[11px] text-slate-400">
            {lang === 'nl'
              ? 'De mobiele app spreekt moderne REST JSON (FHIR), terwijl de interne radiologie-werklijst nog op HL7v2 ORM^O01 draait.'
              : 'The mobile app speaks REST JSON (FHIR), while the internal RIS still operates on HL7v2 ORM^O01.'}
          </p>
          <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 font-mono text-[11px] space-y-1.5 text-slate-200">
            <div>1. POST /fhir/Appointment (MRI_KNEE_R)</div>
            <div className="text-slate-500 text-center">↓ Mirth JS Mapper ↓</div>
            <div>
              2. ORM^O01 ORC|NW|
              <ContinuityValue category="order">{state.clinical.mriOrderId}</ContinuityValue>
            </div>
          </div>
        </div>

        {booked && (
          <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2 text-[11px] text-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>MRI afspraak bevestigd voor {slot}!</span>
          </div>
        )}
      </div>
    </div>
  );
};
