import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  FlaskConical,
  Globe,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { formatPatientFullName } from '../../data/defaults';
import { ContinuityValue } from '../ContinuityValue';
import { EchoPacVisual, LiveEcgVisual, OrbitXrayVisual } from '../visuals/MedicalVisuals';

export const Step6Hospital2Spoed: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const fetched = isTriggered(6, 'pix_match') && isTriggered(6, 'xds_query') && isTriggered(6, 'wado_rx');

  return (
    <div className="space-y-3">
      {/* Spoed EMR Header */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 space-y-3 text-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 font-mono text-[11px] font-bold">
              {state.clinical.hospital2Name} · SPOED (ED)
            </span>
            <h3 className="text-sm font-bold text-white mt-1">
              {formatPatientFullName(state.patient)} — {state.staff.edPhysician}
            </h3>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <ContinuityValue category="identity" className="bg-slate-900 border-slate-700">
              Local PID: {state.patient.hosp2Pid}
            </ContinuityValue>
            <ContinuityValue category="identity" className="bg-slate-900 border-slate-700">
              INSZ: {state.patient.insz}
            </ContinuityValue>
          </div>
        </div>

        {/* eHealth IC Banner */}
        <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="font-bold text-white">
                {lang === 'nl'
                  ? 'eHealth Informed Consent Actief — Vlaamse eHealth Hub bevragen?'
                  : 'eHealth Informed Consent Active — Query Vlaamse eHealth Hub?'}
              </div>
              <div className="text-[11px] text-slate-400">
                {lang === 'nl'
                  ? 'Patiënt is verward na syncope. PIXm + XDS.b zoekt op INSZ recente opnames in andere ziekenhuizen.'
                  : 'Patient is disoriented after syncope. PIXm + XDS.b resolves INSZ across hospitals.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerMessages(6, ['pix_match', 'xds_query', 'wado_rx'])}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs cursor-pointer ${
              fetched
                ? 'bg-slate-800 border border-slate-700 text-slate-400'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>
              {fetched
                ? 'eHealth Hub Opgehaald ✓'
                : 'Query eHealth Hub (PIXm / XDS.b / WADO-RS)'}
            </span>
          </button>
        </div>

        {/* Fetched UZ Leuven Record */}
        {fetched && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-rose-950/35 border border-rose-500/50 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-rose-300 font-bold">
                <AlertOctagon className="w-4 h-4" />
                <span>UZ Leuven RX Verslag (2 uur geleden)</span>
              </div>
              <div className="text-[11px] text-slate-300 font-mono">
                Matched IDs: <ContinuityValue category="identity">{state.patient.uzlPid}</ContinuityValue> ↔{' '}
                <ContinuityValue category="identity">{state.patient.hosp2Pid}</ContinuityValue>
              </div>
              <p className="text-xs text-rose-100 bg-rose-500/15 border border-rose-500/30 rounded p-2">
                <ContinuityValue category="alert">
                  Klein radio-opaak metaalfragment (metaalsplinter) thv rechter orbita / vasculaire
                  zone. Risico op migratie. Contra-indicatie voor MRI!
                </ContinuityValue>
              </p>
            </div>
            <div>
              <OrbitXrayVisual showAnnotation />
              <div className="text-[10px] font-mono text-slate-400 mt-1 text-right">
                Streamed live from UZ Leuven via WADO-RS ({state.clinical.rxStudyUid.slice(-12)})
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Step7EdDiagnostics: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const [tab, setTab] = useState<'lis' | 'ecg' | 'echo'>('lis');

  const lisDone = isTriggered(7, 'lab_orm_oru');
  const ecgDone = isTriggered(7, 'ecg_store');
  const echoDone = isTriggered(7, 'echo_store');

  return (
    <div className="space-y-3">
      {/* 3 Mini-Tabs */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setTab('lis')}
          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
            tab === 'lis'
              ? 'bg-slate-800 border-slate-400 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" />
            1. LIS (Labo)
          </span>
          {lisDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </button>

        <button
          type="button"
          onClick={() => setTab('ecg')}
          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
            tab === 'ecg'
              ? 'bg-slate-800 border-slate-400 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            2. 12-Lead ECG
          </span>
          {ecgDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </button>

        <button
          type="button"
          onClick={() => setTab('echo')}
          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
            tab === 'echo'
              ? 'bg-slate-800 border-slate-400 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4" />
            3. EchoPAC
          </span>
          {echoDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </button>
      </div>

      {/* Tab Content */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs space-y-3">
        {tab === 'lis' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">
                {state.clinical.hospital2Name} LIS — Spoed Bloedonderzoek
              </span>
              <ContinuityValue category="identity" className="font-mono text-[11px]">
                {state.patient.hosp2Pid}
              </ContinuityValue>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span>TROP-I (Troponine I)</span>
                {lisDone ? (
                  <ContinuityValue category="alert" className="font-bold">
                    184 ng/L (HIGH &lt;14)
                  </ContinuityValue>
                ) : (
                  <span className="text-slate-500">Pending...</span>
                )}
              </div>
              <div className="flex justify-between">
                <span>COAG (INR)</span>
                {lisDone ? (
                  <span className="text-slate-300">1.04 ratio (Normal)</span>
                ) : (
                  <span className="text-slate-500">Pending...</span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerMessages(7, ['lab_orm_oru'])}
              className={`px-4 py-2 rounded-lg font-bold cursor-pointer ${
                lisDone
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {lisDone
                ? 'Analyser Resultaten Ontvangen (ORU^R01) ✓'
                : lang === 'nl'
                ? 'Start Labo Analyser (ORM → ORU)'
                : 'Run Lab Analyzer (ORM → ORU)'}
            </button>
          </div>
        )}

        {tab === 'ecg' && (
          <div className="space-y-3">
            <LiveEcgVisual />
            <button
              type="button"
              onClick={() => triggerMessages(7, ['ecg_store'])}
              className={`px-4 py-2 rounded-lg font-bold cursor-pointer ${
                ecgDone
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {ecgDone ? 'ECG Gearchiveerd (DICOM C-STORE) ✓' : 'Archiveer 12-Lead ECG (C-STORE)'}
            </button>
          </div>
        )}

        {tab === 'echo' && (
          <div className="space-y-3">
            <EchoPacVisual />
            <button
              type="button"
              onClick={() => triggerMessages(7, ['echo_store'])}
              className={`px-4 py-2 rounded-lg font-bold cursor-pointer ${
                echoDone
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {echoDone
                ? 'Echo Cine Loop op PACS (C-STORE) ✓'
                : 'Stuur Echo Cine naar PACS (C-STORE)'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
