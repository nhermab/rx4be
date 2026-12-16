import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowRightLeft,
  CheckCircle2,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { ContinuityValue } from '../ContinuityValue';
import { KneeCtVisual, OrbitXrayVisual } from '../visuals/MedicalVisuals';

export const Step12MobileCheckIn: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const checkedIn = isTriggered(12, 'fhir_encounter') && isTriggered(12, 'adt_arrival');

  return (
    <div className="max-w-md mx-auto rounded-3xl border-4 border-slate-700 bg-slate-950 p-4 space-y-3 text-xs shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="font-bold text-emerald-400 flex items-center gap-1.5">
          <Smartphone className="w-4 h-4" />
          mynexuzhealth · Check-In
        </span>
        <span className="text-[10px] font-mono text-sky-300">UZ Leuven Campus Gasthuisberg</span>
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-1.5">
        <div className="text-[11px] text-slate-400">Vandaag · 10:30</div>
        <div className="text-sm font-bold text-white">MRI Knie Rechts — Radiologie</div>
        <div className="font-mono text-[11px] text-slate-300">
          Patiënt:{' '}
          <ContinuityValue category="identity">
            {state.patient.firstName} {state.patient.lastName}
          </ContinuityValue>
        </div>
      </div>

      {checkedIn ? (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/60 p-3 text-emerald-100 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-300" />
            U bent aangemeld!
          </div>
          <p className="text-[11px]">
            Sla de hoofdbalie Inschrijvingen over en ga rechtstreeks naar{' '}
            <strong>Radiologie (Route 214)</strong>.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => triggerMessages(12, ['fhir_encounter', 'adt_arrival'])}
        className={`w-full py-2.5 px-3 rounded-xl font-bold cursor-pointer ${
          checkedIn
            ? 'bg-emerald-500/25 border border-emerald-400/60 text-emerald-200'
            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
        }`}
      >
        {checkedIn
          ? 'Aangemeld op Route 214 (FHIR + ADT^A08) ✓'
          : lang === 'nl'
          ? 'Ik ben aangekomen / Check In Now'
          : 'Check In Now (Bypass Main Reception)'}
      </button>
    </div>
  );
};

export const Step13SafetyCatch: React.FC = () => {
  const { state, updateClinical, triggerMessages, isTriggered, lang } = useJourney();
  const [mriBlockedWarning, setMriBlockedWarning] = useState(false);

  const swapped = isTriggered(13, 'orm_cancel_mri') && isTriggered(13, 'orm_new_ct');

  const handleSwapToCt = () => {
    setMriBlockedWarning(false);
    updateClinical({ metalAlertFlag: true });
    triggerMessages(13, ['orm_cancel_mri', 'orm_new_ct']);
  };

  return (
    <div className="space-y-3 text-xs">
      {/* Flashing Red MRI Contraindication Alert */}
      <div
        className={`rounded-xl border-2 p-3.5 space-y-2 ${
          swapped
            ? 'bg-emerald-950/35 border-emerald-500/60'
            : 'bg-rose-950/50 border-rose-500 shadow-lg shadow-rose-500/20'
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            {swapped ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-200">
                  Veiligheidsinterventie Geslaagd — MRI Geannuleerd → CT Knie Actief
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />
                <span className="text-rose-200">
                  ⚠️ MRI CONTRA-INDICATION DETECTED (3-Tesla Magnet!)
                </span>
              </>
            )}
          </div>
          <span className="font-mono text-[11px] text-slate-300">
            RIS Safety Screen · {state.staff.radiologist}
          </span>
        </div>

        <div className="rounded-lg bg-slate-950/80 border border-rose-500/40 p-2.5 space-y-1 text-[11px]">
          <div className="text-slate-300">
            <strong>Bron 1:</strong> ORU^R01 (UZ Leuven Stap 5) ·{' '}
            <strong>Bron 2:</strong> XDS Ontslagbrief ({state.clinical.hospital2Name} Stap 9)
          </div>
          <div className="text-rose-200">
            <ContinuityValue category="alert">
              Voorgeschiedenis metaalsplinter / mogelijke residuele ferromagnetische microfragmenten!
            </ContinuityValue>
          </div>
        </div>

        {mriBlockedWarning && !swapped && (
          <div className="rounded-lg bg-rose-600 text-white p-2.5 font-semibold flex items-start gap-2">
            <AlertOctagon className="w-5 h-5 shrink-0" />
            <span>
              {lang === 'nl'
                ? 'GEBLOKKEERD: Een 3-Tesla magneetveld oefent extreme projectiel- en torsiekracht uit op ferromagnetisch metaal en veroorzaakt RF-verhitting. Kies voor CT!'
                : 'BLOCKED: A 3-Tesla magnetic field exerts severe projectile/torque force and RF heating on residual metal fragments. Switch order to CT!'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5 flex-wrap pt-1">
          <button
            type="button"
            disabled={swapped}
            onClick={() => setMriBlockedWarning(true)}
            className="px-3 py-2 rounded-lg border border-rose-500/60 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 font-semibold disabled:opacity-40 cursor-pointer"
          >
            Proceed with 3T MRI
          </button>

          <button
            type="button"
            onClick={handleSwapToCt}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>
              {swapped
                ? `Order Gewijzigd: ${state.clinical.mriOrderId} (CA) → ${state.clinical.ctOrderId} (NW) ✓`
                : 'Cancel MRI & Order CT Knee Instead (ORM^O01)'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const Step14CtChallenge: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang, autoSolveSignal } = useJourney();
  const [modalityFilter, setModalityFilter] = useState<'MR' | 'CT'>('MR');
  const [mwlFeedback, setMwlFeedback] = useState<string>('');
  const [moveDestAe, setMoveDestAe] = useState('UZL_RAD_WS99'); // Typo to fix -> UZL_RAD_WS01
  const [moveFeedback, setMoveFeedback] = useState<string>('');

  const cfindOk = isTriggered(14, 'ct_cfind');
  const cstoreOk = isTriggered(14, 'ct_cstore');
  const cmoveOk = isTriggered(14, 'pacs_cmove');

  useEffect(() => {
    if (autoSolveSignal.stepId === 14 && autoSolveSignal.nonce > 0) {
      setModalityFilter('CT');
      setMwlFeedback(`Found 1 scheduled CT procedure: ${state.clinical.ctAccession}`);
      setMoveDestAe('UZL_RAD_WS01');
      setMoveFeedback('C-MOVE-RSP: 0x0000 (Prior RX pushed to UZL_RAD_WS01)');
    }
  }, [autoSolveSignal, state.clinical.ctAccession]);

  const handleQueryMwl = () => {
    if (modalityFilter === 'MR') {
      setMwlFeedback(
        `0 matches for Modality=MR (${state.clinical.mriOrderId} was cancelled by ORM^O01 CA!). Switch filter to CT.`
      );
      return;
    }
    setMwlFeedback(`Found 1 scheduled CT procedure: ${state.clinical.ctAccession}`);
    triggerMessages(14, ['ct_cfind']);
  };

  const handleCmove = () => {
    if (moveDestAe.trim() !== 'UZL_RAD_WS01') {
      setMoveFeedback(
        `C-MOVE Failed (0xA801 Move Destination Unknown): "${moveDestAe}". Spec requires UZL_RAD_WS01.`
      );
      return;
    }
    setMoveFeedback('C-MOVE-RSP: 0x0000 (Prior RX pushed to UZL_RAD_WS01)');
    triggerMessages(14, ['pacs_cmove']);
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 1. CT MWL C-FIND */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-bold text-sky-300 flex items-center gap-1.5">
            <Wrench className="w-4 h-4 text-amber-400" />
            1. CT Room 1 Worklist Query (C-FIND)
          </span>
          <div className="flex items-center gap-2">
            <select
              value={modalityFilter}
              onChange={(e) => setModalityFilter(e.target.value as 'MR' | 'CT')}
              className="rounded bg-slate-900 border border-slate-700 px-2 py-1 font-mono text-white"
            >
              <option value="MR">Modality = MR</option>
              <option value="CT">Modality = CT</option>
            </select>
            <button
              type="button"
              onClick={handleQueryMwl}
              className="px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
            >
              Query MWL (C-FIND)
            </button>
          </div>
        </div>
        {mwlFeedback && (
          <div
            className={`font-mono text-[11px] px-2.5 py-1.5 rounded border ${
              cfindOk
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
            }`}
          >
            {mwlFeedback}
          </div>
        )}
      </div>

      {/* 2. Acquire CT + 3. C-MOVE Prior Study */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-300">2. Acquire CT Knee (C-STORE)</span>
            {cstoreOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {cstoreOk ? (
            <KneeCtVisual />
          ) : (
            <div className="h-40 rounded-lg border border-dashed border-slate-700 flex items-center justify-center text-slate-500 text-center p-3">
              {lang === 'nl'
                ? 'Query eerst MWL met Modality=CT'
                : 'Query MWL with Modality=CT first'}
            </div>
          )}
          <button
            type="button"
            disabled={!cfindOk}
            onClick={() => triggerMessages(14, ['ct_cstore'])}
            className="w-full py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold cursor-pointer disabled:cursor-not-allowed"
          >
            {cstoreOk ? 'CT Knee Stored (C-STORE) ✓' : 'Acquire CT Knee & Send to PACS'}
          </button>
        </div>

        <div className="rounded-xl bg-slate-950 border border-amber-500/40 p-3 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300">3. Prefetch Prior Study (C-MOVE)</span>
              {cmoveOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-slate-400">
              Spec: Push prior RX study (<ContinuityValue category="order">{state.clinical.rxStudyUid.slice(-10)}</ContinuityValue>) to workstation{' '}
              <code className="text-sky-300">UZL_RAD_WS01</code>.
            </p>
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Move Destination AE Title</span>
              <input
                type="text"
                value={moveDestAe}
                onChange={(e) => setMoveDestAe(e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-amber-300"
              />
            </label>
            {moveFeedback && (
              <div
                className={`font-mono text-[11px] p-2 rounded border ${
                  cmoveOk
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                }`}
              >
                {moveFeedback}
              </div>
            )}
            {cmoveOk && <OrbitXrayVisual showAnnotation />}
          </div>

          <button
            type="button"
            disabled={!cstoreOk}
            onClick={handleCmove}
            className="w-full py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold cursor-pointer disabled:cursor-not-allowed"
          >
            {cmoveOk ? 'Prior RX Prefetched (C-MOVE) ✓' : 'Prefetch Prior RX (C-MOVE)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Step15JourneyRecap: React.FC = () => {
  const { state, triggerMessages, isTriggered, allFiredMessages, resetAll, lang } = useJourney();
  const [viewTab, setViewTab] = useState<'matrix' | 'app' | 'gp'>('matrix');

  const finalDone = isTriggered(15, 'oru_ct_final');

  return (
    <div className="space-y-3 text-xs">
      {/* Final Report Banner */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-500/15 via-sky-500/15 to-purple-500/15 border border-emerald-500/40 p-3 flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="font-bold text-emerald-300 text-sm">
            CT Knie Rechts: Lichte botkneuzing, geen fractuur!
          </div>
          <div className="text-[11px] text-slate-300">
            {allFiredMessages.length} live berichten uitgewisseld over 7 standaarden (HL7v2, DICOM
            DIMSE, DICOMweb, FHIR, IHE XDS.b/XDS-I.b, PIXm, KMEHR).
          </div>
        </div>
        <button
          type="button"
          onClick={() => triggerMessages(15, ['oru_ct_final'])}
          className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
        >
          {finalDone ? 'Eindverslag Gepubliceerd ✓' : 'Publiceer Eindverslag (ORU^R01 + XDS)'}
        </button>
      </div>

      {/* Recap Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setViewTab('matrix')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            viewTab === 'matrix'
              ? 'bg-sky-500/20 border-sky-400 text-sky-200'
              : 'bg-slate-950 border-slate-800 text-slate-400'
          }`}
        >
          Data Continuity Traceability
        </button>
        <button
          type="button"
          onClick={() => setViewTab('app')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            viewTab === 'app'
              ? 'bg-purple-500/20 border-purple-400 text-purple-200'
              : 'bg-slate-950 border-slate-800 text-slate-400'
          }`}
        >
          mynexuzhealth Notificatie
        </button>
        <button
          type="button"
          onClick={() => setViewTab('gp')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            viewTab === 'gp'
              ? 'bg-orange-500/20 border-orange-400 text-orange-200'
              : 'bg-slate-950 border-slate-800 text-slate-400'
          }`}
        >
          GP PACSonWEB Timeline
        </button>
      </div>

      {viewTab === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-blue-950/30 border border-blue-500/40 p-3 space-y-1.5">
            <div className="font-bold text-blue-300">🟦 Patient Identity</div>
            <div className="font-mono text-[11px] text-blue-100">INSZ: {state.patient.insz}</div>
            <div className="font-mono text-[11px] text-blue-200">UZL: {state.patient.uzlPid}</div>
            <div className="font-mono text-[11px] text-blue-200">H2: {state.patient.hosp2Pid}</div>
            <p className="text-[11px] text-slate-300 pt-1">
              PID-3 &amp; PIXm koppelden twee gescheiden ziekenhuisnummers via één Belgisch INSZ.
            </p>
          </div>

          <div className="rounded-xl bg-amber-950/30 border border-amber-500/40 p-3 space-y-1.5">
            <div className="font-bold text-amber-300">🟧 Order &amp; Study Tracking</div>
            <div className="font-mono text-[11px] text-amber-100">
              RX: {state.clinical.rxAccession}
            </div>
            <div className="font-mono text-[11px] text-amber-100">
              CT: {state.clinical.ctAccession}
            </div>
            <p className="text-[11px] text-slate-300 pt-1">
              ORM^O01 → C-FIND → C-STORE → XDS-I.b → WADO-RS &amp; C-MOVE zonder manueel overtypen.
            </p>
          </div>

          <div className="rounded-xl bg-rose-950/30 border border-rose-500/40 p-3 space-y-1.5">
            <div className="font-bold text-rose-300">🟥 Safety Loop (Metaalsplinter)</div>
            <div className="text-[11px] text-rose-100">
              Stap 1 Klacht → Stap 5 ORU^R01 → Stap 6 Spoed → Stap 13 3T-MRI Blok.
            </div>
            <p className="text-[11px] text-slate-300 pt-1">
              Interoperabiliteit voorkwam een ernstig MRI-incident.
            </p>
          </div>
        </div>
      )}

      {viewTab === 'app' && (
        <div className="rounded-xl bg-slate-950 border border-purple-500/40 p-3 space-y-1.5">
          <div className="font-bold text-emerald-400">
            🔔 mynexuzhealth Push Notificatie ({state.patient.firstName})
          </div>
          <p className="text-slate-200">
            &ldquo;Nieuw verslag beschikbaar: CT Knie Rechts ({state.staff.radiologist}) — Lichte
            botkneuzing, geen fractuur.&rdquo;
          </p>
        </div>
      )}

      {viewTab === 'gp' && (
        <div className="rounded-xl bg-slate-950 border border-orange-500/40 p-3 space-y-1.5">
          <div className="font-bold text-orange-300">
            Huisarts Dossier — {state.patient.gpName}
          </div>
          <ul className="list-disc pl-4 text-slate-300 space-y-1">
            <li>UZ Leuven RX Orbita ({state.clinical.rxAccession}) — Metaalsplinter</li>
            <li>{state.clinical.hospital2Name} Cardiochirurgie — Splinter verwijderd</li>
            <li>UZ Leuven CT Knie ({state.clinical.ctAccession}) — Botkneuzing</li>
          </ul>
        </div>
      )}

      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={() => resetAll(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>
            {lang === 'nl'
              ? 'Reset & Probeer met Nieuwe Studentennaam'
              : 'Reset & Run with New Student Name'}
          </span>
        </button>
      </div>
    </div>
  );
};
