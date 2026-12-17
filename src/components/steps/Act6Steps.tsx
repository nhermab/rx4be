import React, { useCallback, useEffect, useState } from 'react';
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
import { formatPatientFullName } from '../../data/defaults';
import { ContinuityValue } from '../ContinuityValue';
import { KneeCtVisual, OrbitXrayVisual } from '../visuals/MedicalVisuals';
import { MriExplosionGag } from '../visuals/MriExplosionGag';

export const Step12MobileCheckIn: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const checkedIn = isTriggered(12, 'fhir_encounter') && isTriggered(12, 'adt_arrival');

  return (
    <div className="max-w-md mx-auto rounded-3xl border-4 border-slate-800 bg-slate-950 p-4 space-y-3 text-xs shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="font-bold text-white flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-slate-400" />
          mynexuzhealth · Check-In
        </span>
        <span className="text-[10px] font-mono text-slate-400">UZ Leuven Campus Gasthuisberg</span>
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-1.5">
        <div className="text-[11px] text-slate-400">Vandaag · 10:30</div>
        <div className="text-sm font-bold text-white">MRI Knie Rechts - Radiologie</div>
        <div className="font-mono text-[11px] text-slate-300">
          Patiënt:{' '}
          <ContinuityValue category="identity">
            {formatPatientFullName(state.patient)}
          </ContinuityValue>
        </div>
      </div>

      {checkedIn ? (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-3 text-emerald-100 space-y-1">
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
            ? 'bg-slate-900 border border-slate-700 text-slate-400'
            : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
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
  const [mriKaboom, setMriKaboom] = useState(false);
  const handleRewind = useCallback(() => {
    setMriKaboom(false);
    setMriBlockedWarning(true);
  }, []);

  const swapped = isTriggered(13, 'orm_cancel_mri') && isTriggered(13, 'orm_new_ct');

  const handleSwapToCt = () => {
    setMriBlockedWarning(false);
    updateClinical({ metalAlertFlag: true });
    triggerMessages(13, ['orm_cancel_mri', 'orm_new_ct']);
  };

  return (
    <div className="space-y-3 text-xs">
      {mriKaboom && (
        <MriExplosionGag lang={lang} patientName={formatPatientFullName(state.patient)} onRewind={handleRewind} />
      )}
      {/* MRI Contraindication Alert */}
      <div
        className={`rounded-xl border-2 p-3.5 space-y-2 ${
          swapped
            ? 'bg-emerald-950/30 border-emerald-500/50'
            : 'bg-rose-950/45 border-rose-500/80'
        }`}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            {swapped ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-200">
                  Veiligheidsinterventie Geslaagd: MRI Geannuleerd → CT Knie Actief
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

        <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 space-y-1 text-[11px]">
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
            onClick={() => setMriKaboom(true)}
            className="px-3 py-2 rounded-lg border border-rose-500/50 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 font-semibold disabled:opacity-40 cursor-pointer"
          >
            {lang === 'nl' ? 'Negeer & start 3T MRI toch 😬' : 'Ignore & proceed with 3T MRI 😬'}
          </button>

          <button
            type="button"
            onClick={handleSwapToCt}
            className={`px-4 py-2 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              swapped
                ? 'bg-slate-900 border border-slate-700 text-slate-300'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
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
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <Wrench className="w-4 h-4 text-slate-400" />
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
              className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                cfindOk
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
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
                : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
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
            <span className="font-bold text-slate-200">2. Acquire CT Knee (C-STORE)</span>
            {cstoreOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          {cstoreOk ? (
            <KneeCtVisual />
          ) : (
            <div className="h-40 rounded-lg border border-dashed border-slate-800 flex items-center justify-center text-slate-500 text-center p-3">
              {lang === 'nl'
                ? 'Query eerst MWL met Modality=CT'
                : 'Query MWL with Modality=CT first'}
            </div>
          )}
          <button
            type="button"
            disabled={!cfindOk}
            onClick={() => triggerMessages(14, ['ct_cstore'])}
            className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer disabled:cursor-not-allowed ${
              cstoreOk
                ? 'bg-slate-900 border border-slate-700 text-slate-400'
                : cfindOk
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-600'
            }`}
          >
            {cstoreOk ? 'CT Knee Stored (C-STORE) ✓' : 'Acquire CT Knee & Send to PACS'}
          </button>
        </div>

        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">3. Prefetch Prior Study (C-MOVE)</span>
              {cmoveOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-slate-400">
              Spec: Push prior RX study (<ContinuityValue category="order">{state.clinical.rxStudyUid.slice(-10)}</ContinuityValue>) to workstation{' '}
              <code className="text-slate-200">UZL_RAD_WS01</code>.
            </p>
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Move Destination AE Title</span>
              <input
                type="text"
                value={moveDestAe}
                onChange={(e) => setMoveDestAe(e.target.value)}
                className="w-full rounded bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-white"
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
            className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer disabled:cursor-not-allowed ${
              cmoveOk
                ? 'bg-slate-900 border border-slate-700 text-slate-400'
                : cstoreOk
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-600'
            }`}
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
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="font-bold text-white text-sm">
            CT Knie Rechts: Lichte botkneuzing, geen fractuur!
          </div>
          <div className="text-[11px] text-slate-400">
            {allFiredMessages.length} live berichten uitgewisseld over 7 standaarden (HL7v2, DICOM
            DIMSE, DICOMweb, FHIR, IHE XDS.b/XDS-I.b, PIXm, KMEHR).
          </div>
        </div>
        <button
          type="button"
          onClick={() => triggerMessages(15, ['oru_ct_final'])}
          className={`px-3.5 py-2 rounded-lg font-bold cursor-pointer ${
            finalDone
              ? 'bg-slate-900 border border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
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
              ? 'bg-slate-800 border-slate-500 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          Data Continuity Traceability
        </button>
        <button
          type="button"
          onClick={() => setViewTab('app')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            viewTab === 'app'
              ? 'bg-slate-800 border-slate-500 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          mynexuzhealth Notificatie
        </button>
        <button
          type="button"
          onClick={() => setViewTab('gp')}
          className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
            viewTab === 'gp'
              ? 'bg-slate-800 border-slate-500 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          GP PACSonWEB Timeline
        </button>
      </div>

      {viewTab === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
            <div className="font-bold text-blue-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Patient Identity
            </div>
            <div className="font-mono text-[11px] text-slate-200">INSZ: {state.patient.insz}</div>
            <div className="font-mono text-[11px] text-slate-300">UZL: {state.patient.uzlPid}</div>
            <div className="font-mono text-[11px] text-slate-300">H2: {state.patient.hosp2Pid}</div>
            <p className="text-[11px] text-slate-400 pt-1">
              PID-3 &amp; PIXm koppelden twee gescheiden ziekenhuisnummers via één Belgisch INSZ.
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Order &amp; Study Tracking
            </div>
            <div className="font-mono text-[11px] text-slate-200">
              RX: {state.clinical.rxAccession}
            </div>
            <div className="font-mono text-[11px] text-slate-200">
              CT: {state.clinical.ctAccession}
            </div>
            <p className="text-[11px] text-slate-400 pt-1">
              ORM^O01 → C-FIND → C-STORE → XDS-I.b → WADO-RS &amp; C-MOVE zonder manueel overtypen.
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
            <div className="font-bold text-rose-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Safety Loop (Metaalsplinter)
            </div>
            <div className="text-[11px] text-slate-200">
              Stap 1 Klacht → Stap 5 ORU^R01 → Stap 6 Spoed → Stap 13 3T-MRI Blok.
            </div>
            <p className="text-[11px] text-slate-400 pt-1">
              Interoperabiliteit voorkwam een ernstig MRI-incident.
            </p>
          </div>
        </div>
      )}

      {viewTab === 'app' && (
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
          <div className="font-bold text-white">
            mynexuzhealth Push Notificatie ({formatPatientFullName(state.patient)})
          </div>
          <p className="text-slate-300">
            &ldquo;Nieuw verslag beschikbaar: CT Knie Rechts ({state.staff.radiologist}): Lichte
            botkneuzing, geen fractuur.&rdquo;
          </p>
        </div>
      )}

      {viewTab === 'gp' && (
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
          <div className="font-bold text-white">
            Huisarts Dossier - {state.patient.gpName}
          </div>
          <ul className="list-disc pl-4 text-slate-300 space-y-1">
            <li>UZ Leuven RX Orbita ({state.clinical.rxAccession}): Metaalsplinter</li>
            <li>{state.clinical.hospital2Name} Cardiochirurgie: Splinter verwijderd</li>
            <li>UZ Leuven CT Knie ({state.clinical.ctAccession}): Botkneuzing</li>
          </ul>
        </div>
      )}

      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={() => resetAll(true)}
          className="btn-primary-contrast inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-200 text-slate-950 font-bold cursor-pointer"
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
