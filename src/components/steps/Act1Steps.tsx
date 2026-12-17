import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { ContinuityValue } from '../ContinuityValue';
import { EyePhotoVisual } from '../visuals/MedicalVisuals';

export const Step1Registration: React.FC = () => {
  const {
    state,
    updatePatient,
    updateStaff,
    updateClinical,
    triggerMessages,
    isTriggered,
    lang,
    autoSolveSignal,
  } = useJourney();

  const [eidRead, setEidRead] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);

  const sumehrDone = isTriggered(1, 'sumehr');
  const adtDone = isTriggered(1, 'adt_a04');

  useEffect(() => {
    if (autoSolveSignal.stepId === 1 && autoSolveSignal.nonce > 0) {
      setEidRead(true);
    }
  }, [autoSolveSignal]);

  const handleReadEid = () => {
    setEidRead(true);
  };

  const handleQuerySumEhr = () => {
    if (!eidRead) setEidRead(true);
    triggerMessages(1, ['sumehr']);
  };

  const handleSignConsent = () => {
    if (!eidRead) setEidRead(true);
    updateClinical({ ehealthConsent: true });
    triggerMessages(1, ['consent', 'adt_a04']);
  };

  return (
    <div className="space-y-3">
      {/* KWS Registration Header */}
      <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5">
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 font-mono text-[11px] font-bold">
              KWS · UZ Leuven
            </span>
            <span className="text-xs font-semibold text-white">
              {lang === 'nl' ? 'Onthaal & Inschrijvingen' : 'Registration & Intake'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleReadEid}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              eidRead
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>
              {eidRead
                ? lang === 'nl'
                  ? 'eID-Chip Ingelezen ✓'
                  : 'eID Chip Read ✓'
                : lang === 'nl'
                ? 'Lees Belgische eID-Kaart'
                : 'Insert Belgian eID Card'}
            </span>
          </button>
        </div>

        {/* Editable Global Patient Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === 'nl' ? 'Voornaam' : 'First Name'}
            </span>
            <input
              type="text"
              value={state.patient.firstName}
              onChange={(e) => updatePatient({ firstName: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === 'nl' ? 'Familienaam' : 'Last Name'}
            </span>
            <input
              type="text"
              value={state.patient.lastName}
              onChange={(e) => updatePatient({ lastName: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span>INSZ / Rijksregisternummer</span>
              <ContinuityValue category="identity" className="text-[10px] font-mono">
                {state.patient.inszRaw}
              </ContinuityValue>
            </span>
            <input
              type="text"
              value={state.patient.insz}
              onChange={(e) => updatePatient({ insz: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === 'nl' ? 'Behandelend Oogarts' : 'Attending Ophthalmologist'}
            </span>
            <input
              type="text"
              value={state.staff.ophthalmologist}
              onChange={(e) => updateStaff({ ophthalmologist: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-[11px] text-slate-400 flex items-center gap-2">
              <span>{lang === 'nl' ? 'Reden van bezoek (PV2-3)' : 'Reason for Visit (PV2-3)'}</span>
              <ContinuityValue category="alert" className="text-[10px]">
                Metaalsplinter
              </ContinuityValue>
            </span>
            <input
              type="text"
              value={state.clinical.reasonForVisit}
              onChange={(e) => updateClinical({ reasonForVisit: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </label>
        </div>
      </div>

      {/* Step 1 Actions: SumEHR + eHealth Informed Consent */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* GP SumEHR Card */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-400" />
                Vitalink / SumEHR
              </span>
              {sumehrDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'nl'
                ? 'Vraag huisarts-gegevens & allergieën op via het Belgisch eHealth-netwerk (KMEHR).'
                : 'Fetch GP SumEHR medical summary & allergies over the Belgian eHealth network.'}
            </p>
            {sumehrDone && (
              <div className="mt-2 rounded-lg bg-slate-900 border border-slate-800 p-2 text-[11px] text-slate-200 space-y-0.5">
                <div className="font-semibold">{state.patient.gpName}</div>
                <div className="text-slate-400">Allergie: Geen gekende medicatie-allergie</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuerySumEhr}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
              sumehrDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : eidRead
                ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            {sumehrDone
              ? lang === 'nl'
                ? 'SumEHR Opgehaald ✓'
                : 'SumEHR Retrieved ✓'
              : lang === 'nl'
              ? 'Bevraag Huisarts Info (SumEHR)'
              : 'Query GP Info (SumEHR)'}
          </button>
        </div>

        {/* eHealth Informed Consent Card */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                eHealth Informed Consent
              </span>
              {adtDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'nl'
                ? 'Activeert Geïnformeerde Toestemming + Therapeutische Relatie en verstuurt ADT^A04.'
                : 'Activates Informed Consent + Therapeutic Link and broadcasts HL7v2 ADT^A04.'}
            </p>
            <button
              type="button"
              onClick={() => setShowLegalModal((v) => !v)}
              className="mt-1 text-[11px] text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              {showLegalModal
                ? lang === 'nl'
                  ? 'Verberg uitleg Therapeutische Relatie'
                  : 'Hide legal explanation'
                : lang === 'nl'
                ? 'Wat is eHealth IC & Therapeutische Relatie?'
                : 'What is eHealth IC & Therapeutic Link?'}
            </button>
            {showLegalModal && (
              <div className="mt-1.5 rounded-lg bg-slate-900 border border-slate-700 p-2 text-[11px] text-slate-300">
                {lang === 'nl'
                  ? 'In België mag een extern ziekenhuis jouw data pas opvragen als (1) je eHealth Informed Consent actief staat én (2) er een Therapeutische Relatie (eID-lezing of spoedverklaring) geregistreerd is.'
                  : 'In Belgium, another hospital may query your records only when (1) eHealth Informed Consent is active and (2) a Therapeutic Relationship is established.'}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleSignConsent}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
              adtDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : sumehrDone
                ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            {adtDone
              ? lang === 'nl'
                ? 'eHealth IC Actief & ADT^A04 Verzonden ✓'
                : 'eHealth IC Signed & ADT^A04 Sent ✓'
              : lang === 'nl'
              ? 'Teken eHealth IC & Registreer (ADT^A04)'
              : 'Sign eHealth IC & Register (ADT^A04)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Step2ConsultAndPhoto: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang } = useJourney();
  const stowDone = isTriggered(2, 'stow_rs');
  const ormDone = isTriggered(2, 'orm_rx');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {/* Left: Physician Companion App (STOW-RS) */}
      <div className="rounded-2xl bg-slate-950 border-2 border-slate-800 p-3 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-slate-400" />
              nexuzhealth Companion App
            </span>
            <span className="text-[10px] font-mono text-slate-500">DICOMweb STOW-RS</span>
          </div>

          <EyePhotoVisual captured={stowDone} />

          <div className="mt-2 rounded-lg bg-slate-900 border border-slate-800 p-2 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">PatientID:</span>
              <ContinuityValue category="identity" className="font-mono">
                {state.patient.uzlPid}
              </ContinuityValue>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Modality:</span>
              <span className="font-mono text-slate-200">XC (External Photo)</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => triggerMessages(2, ['stow_rs'])}
          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
            stowDone
              ? 'bg-slate-900 border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
          }`}
        >
          {stowDone
            ? lang === 'nl'
              ? 'Oogfoto geüpload naar PACS (STOW-RS) ✓'
              : 'Photo Uploaded via STOW-RS ✓'
            : lang === 'nl'
            ? 'Neem Foto & Upload naar PACS (STOW-RS)'
            : 'Capture & Upload to PACS (STOW-RS)'}
        </button>
      </div>

      {/* Right: KWS Order Entry (ORM^O01) */}
      <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-3.5 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-slate-400" />
              KWS Order Entry
            </span>
            <span className="text-[10px] font-mono text-slate-500">HL7v2 ORM^O01</span>
          </div>

          <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Aanvrager:</span>
              <span className="text-white font-medium">{state.staff.ophthalmologist}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Onderzoek:</span>
              <span className="font-mono text-slate-100 font-semibold">
                RX_ORBIT (RX Schedel &amp; Oogkassen)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">AccessionNumber:</span>
              <ContinuityValue category="order" className="font-mono font-bold">
                {state.clinical.rxAccession}
              </ContinuityValue>
            </div>
            <div className="pt-1 border-t border-slate-800">
              <span className="text-slate-400 block text-[11px]">Klinische indicatie:</span>
              <ContinuityValue category="alert" className="text-[11px] mt-0.5">
                {state.clinical.reasonForVisit}
              </ContinuityValue>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => triggerMessages(2, ['orm_rx'])}
          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
            ormDone
              ? 'bg-slate-900 border-slate-700 text-slate-400'
              : stowDone
              ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5" />
            {ormDone
              ? lang === 'nl'
                ? 'RX Order Ondertekend (ORM^O01) ✓'
                : 'Order Signed & Sent (ORM^O01) ✓'
              : lang === 'nl'
              ? 'Onderteken Order (ORM^O01)'
              : 'Sign Order (ORM^O01)'}
          </span>
        </button>
      </div>
    </div>
  );
};
