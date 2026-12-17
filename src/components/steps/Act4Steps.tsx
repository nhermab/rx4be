import React, { useEffect, useState } from 'react';
import {
  BedDouble,
  CheckCircle2,
  DoorOpen,
  Film,
  Wrench,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { ContinuityValue } from '../ContinuityValue';
import { EndoscopicSurgeryVisual } from '../visuals/MedicalVisuals';
import { GagPopup } from '../GagPopup';

export const Step8DigitalOrChallenge: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang, autoSolveSignal } = useJourney();

  const [codec, setCodec] = useState('1.2.840.10008.1.2.1'); // Fault #1: Uncompressed RGB
  const [destAe, setDestAe] = useState('AZM_TEST_PACS'); // Fault #2: Test AE instead of PROD
  const [errorMsg, setErrorMsg] = useState(
    'PACS ARCHIVE FAILED — Transfer Syntax Not Supported / Storage Rejected'
  );

  const done = isTriggered(8, 'or_cstore');
  const [orPopup, setOrPopup] = useState(false);

  useEffect(() => {
    if (autoSolveSignal.stepId === 8 && autoSolveSignal.nonce > 0) {
      setCodec('1.2.840.10008.1.2.4.102');
      setDestAe('AZM_PROD_PACS');
      setErrorMsg('C-STORE-RSP: 0x0000 Success — H.264 Surgical Video Archived');
    }
  }, [autoSolveSignal]);

  const handleTestAndArchive = () => {
    if (codec !== '1.2.840.10008.1.2.4.102') {
      setErrorMsg(
        'DICOM 0xA900 Rejection: Uncompressed RGB stream (4.2 GB) exceeds PACS video limit! Select MPEG-4 AVC/H.264 (1.2.840.10008.1.2.4.102).'
      );
      return;
    }
    if (destAe.trim() !== 'AZM_PROD_PACS') {
      setErrorMsg(
        `A-ASSOCIATE-RJ: Destination AE "${destAe}" unreachable from OR4 VLAN. Expected: AZM_PROD_PACS.`
      );
      return;
    }
    setErrorMsg('C-STORE-RSP: 0x0000 Success — H.264 Surgical Video Archived');
    triggerMessages(8, ['or_cstore']);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {/* Live Surgical Endoscopic Feed */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <Film className="w-4 h-4 text-slate-400" />
            Digital OR 4 — {state.staff.cardiacSurgeon}
          </span>
          <ContinuityValue category="order" className="font-mono text-[10px]">
            {state.clinical.orStudyUid.slice(-12)}
          </ContinuityValue>
        </div>
        <EndoscopicSurgeryVisual
          archived={done}
          codecLabel={codec === '1.2.840.10008.1.2.4.102' ? 'H.264 (1.2.4.102)' : 'Uncompressed RGB'}
        />
        <button
          type="button"
          onClick={() => setOrPopup(true)}
          className="w-full py-1.5 px-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-[11px] font-semibold cursor-pointer"
        >
          {lang === 'nl' ? '😱 Bekijk de ongefilterde OK-camera (op eigen risico)' : '😱 View the unfiltered OR camera (at your own risk)'}
        </button>
        {orPopup && (
          <GagPopup
            file="popup-or-nightmare.webp"
            lang={lang}
            warning={lang === 'nl' ? 'NIET KIJKEN NA HET ETEN' : 'DO NOT VIEW AFTER LUNCH'}
            title={lang === 'nl' ? 'OK 4 · Ongefilterde camera' : 'OR 4 · Unfiltered camera'}
            caption={
              lang === 'nl'
                ? 'Dit is waarom de PACS-archivering H.264 gebruikt: niemand wil dit in 4,2 GB ongecomprimeerd RGB.'
                : 'This is why PACS archiving uses H.264: nobody wants this in 4.2 GB of uncompressed RGB.'
            }
            onClose={() => setOrPopup(false)}
          />
        )}
        <div
          className={`rounded-lg px-2.5 py-2 font-mono text-[11px] border ${
            done
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
          }`}
        >
          {errorMsg}
        </div>
      </div>

      {/* OR Capture Box Troubleshooting */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-3 text-xs">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <Wrench className="w-4 h-4 text-slate-400" />
            <span>OR Video Router — Capture Box Config</span>
          </div>

          <div className="rounded-lg bg-slate-900 border border-slate-800 p-2 text-[11px] text-slate-300">
            <strong className="text-white">Hospital IT Spec:</strong>{' '}
            {lang === 'nl'
              ? 'Gebruik MPEG-4 AVC/H.264 High Profile (1.2.840.10008.1.2.4.102) en stuur naar AZM_PROD_PACS.'
              : 'Use MPEG-4 AVC/H.264 High Profile (1.2.840.10008.1.2.4.102) and target AZM_PROD_PACS.'}
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">Video Codec / Transfer Syntax UID</span>
            <select
              value={codec}
              onChange={(e) => setCodec(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-white"
            >
              <option value="1.2.840.10008.1.2.1">
                Uncompressed RGB / Explicit VR (1.2.840.10008.1.2.1)
              </option>
              <option value="1.2.840.10008.1.2.4.102">
                MPEG-4 AVC / H.264 High Profile (1.2.840.10008.1.2.4.102)
              </option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">Destination PACS AE Title</span>
            <input
              type="text"
              value={destAe}
              onChange={(e) => setDestAe(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-white"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={handleTestAndArchive}
          className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer ${
            done
              ? 'bg-slate-900 border border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          {done
            ? 'Surgical Video Archived (C-STORE) ✓'
            : 'Test & Archive Surgical Video (C-STORE)'}
        </button>
      </div>
    </div>
  );
};

export const Step9WardAndDischarge: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const transferDone = isTriggered(9, 'adt_a02');
  const dischargeDone = isTriggered(9, 'adt_a03') && isTriggered(9, 'xds_discharge');

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Transfer Card */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <BedDouble className="w-4 h-4 text-slate-400" />
                {state.clinical.hospital2Name} — Bed Management
              </span>
              {transferDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 font-mono text-[11px] space-y-1">
              <div>
                Patient: <ContinuityValue category="identity">{state.patient.hosp2Pid}</ContinuityValue>
              </div>
              <div className="text-slate-300">Route: OR4 → CARDIO-412 (Bed B1)</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerMessages(9, ['adt_a02'])}
            className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer ${
              transferDone
                ? 'bg-slate-900 border border-slate-700 text-slate-400'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            {transferDone
              ? 'Overgeplaatst naar Kamer 412 (ADT^A02) ✓'
              : 'Transfer to Ward 412 (ADT^A02)'}
          </button>
        </div>

        {/* Discharge Card */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <DoorOpen className="w-4 h-4 text-slate-400" />
                Ontslagbrief &amp; eHealth Hub
              </span>
              {dischargeDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 text-[11px] text-slate-200 leading-relaxed">
              &ldquo;
              <ContinuityValue category="alert">Metaalsplinter verwijderd uit hart</ContinuityValue>.
              Patiënt klaagt nog over pijnlijke rechterknie na val bij syncope — verdere opvolging
              knie aangewezen.&rdquo;
            </p>
          </div>

          <button
            type="button"
            disabled={!transferDone}
            onClick={() => triggerMessages(9, ['adt_a03', 'xds_discharge'])}
            className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              dischargeDone
                ? 'bg-slate-900 border border-slate-700 text-slate-400'
                : transferDone
                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-600'
            }`}
          >
            {dischargeDone
              ? 'Ontslag & XDS.b Gepubliceerd ✓'
              : lang === 'nl'
              ? 'Ontslag Patiënt & Publiceer (ADT^A03 + XDS.b)'
              : 'Discharge Patient & Publish (ADT^A03 + XDS.b)'}
          </button>
        </div>
      </div>
    </div>
  );
};
