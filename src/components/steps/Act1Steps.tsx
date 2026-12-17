import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  Lock,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { formatPatientFullName } from '../../data/defaults';
import { ContinuityValue } from '../ContinuityValue';
import { DoctorLockScreen, EyePhotoVisual } from '../visuals/MedicalVisuals';
import { GagPopup } from '../GagPopup';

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

  const [showLegalModal, setShowLegalModal] = useState(false);

  const adtDone = isTriggered(1, 'adt_a04');
  const consentDone = isTriggered(1, 'consent');
  const canFetchSumehr = consentDone && state.clinical.ehealthConsent;
  const sumehrDone = isTriggered(1, 'sumehr');
  const updateDone = isTriggered(1, 'adt_a08_update');

  useEffect(() => {
    if (autoSolveSignal.stepId === 1 && autoSolveSignal.nonce > 0) {
      // Context auto-solve already sets honorific + consent + all 4 triggers
    }
  }, [autoSolveSignal]);

  // Step 1.1: Load Belgian eID chip -> sends HL7v2 ADT^A04 first!
  const handleReadEidAndSendAdt = () => {
    triggerMessages(1, ['adt_a04']);
  };

  // Step 1.2: Register eHealth Informed Consent (requires ADT^A04 first)
  const handleSignConsent = () => {
    if (!adtDone) return;
    updateClinical({ ehealthConsent: true });
    triggerMessages(1, ['consent']);
  };

  // Step 1.3: Query GP SumEHR from Vitalink / eHealth Vault (requires active IC first)
  const handleQuerySumEhr = () => {
    if (!canFetchSumehr) return;
    triggerMessages(1, ['sumehr']);
  };

  // Step 1.4: Update patient with real honorific "Markies Nick Hermans" (ADT^A08)
  const handleUpdateHonorific = () => {
    if (!sumehrDone) return;
    const nextHonorific = state.patient.honorific.trim() || 'Markies';
    updatePatient({ honorific: nextHonorific });
    triggerMessages(1, ['adt_a08_update']);
  };

  const previewTargetName = `${state.patient.honorific.trim() || 'Markies'} ${state.patient.firstName} ${state.patient.lastName}`;

  return (
    <div className="space-y-3">
      {/* KWS Registration Header + Step 1.1 Load eID Chip */}
      <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5">
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800 flex-wrap">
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
            onClick={handleReadEidAndSendAdt}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              adtDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>
              {adtDone
                ? lang === 'nl'
                  ? '1. eID-Chip Ingelezen & ADT^A04 Verzonden ✓'
                  : '1. eID Chip Loaded & ADT^A04 Sent ✓'
                : lang === 'nl'
                ? '1. Lees Belgische eID-Chip (ADT^A04)'
                : '1. Load eID Chip (ADT^A04)'}
            </span>
          </button>
        </div>

        {/* Editable Global Patient Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === 'nl' ? 'Aanspreektitel / Honorific' : 'Honorific Prefix'}
            </span>
            <input
              type="text"
              placeholder="Markies"
              value={state.patient.honorific}
              onChange={(e) => updatePatient({ honorific: e.target.value })}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-slate-400"
            />
          </label>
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
          <label className="space-y-1 sm:col-span-2">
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
          <label className="space-y-1 sm:col-span-3">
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

      {/* Strict Sequential Workflow: 2. eHealth IC -> 3. SumEHR -> 4. Honorific Update (ADT^A08) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Step 1.2: eHealth Informed Consent (Requires ADT^A04 first) */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                2. eHealth IC
              </span>
              {consentDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : !adtDone ? (
                <Lock className="w-3.5 h-3.5 text-slate-500" />
              ) : null}
            </div>
            <p className="text-[11px] text-slate-400">
              {!adtDone
                ? lang === 'nl'
                  ? 'Geblokkeerd: stuur eerst ADT^A04 (Stap 1) zodat de patiënt in KWS geregistreerd staat.'
                  : 'Locked: send ADT^A04 first (Step 1) before registering Informed Consent.'
                : lang === 'nl'
                ? 'Activeert Geïnformeerde Toestemming + Therapeutische Relatie op eHealth.'
                : 'Registers eHealth Informed Consent + Therapeutic Relationship.'}
            </p>
            <button
              type="button"
              onClick={() => setShowLegalModal((v) => !v)}
              className="mt-1 text-[11px] text-slate-400 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              {showLegalModal
                ? lang === 'nl'
                  ? 'Verberg uitleg'
                  : 'Hide legal info'
                : lang === 'nl'
                ? 'Uitleg IC & Therapeutische Relatie'
                : 'What is eHealth IC?'}
            </button>
            {showLegalModal && (
              <div className="mt-1.5 rounded-lg bg-slate-900 border border-slate-700 p-2 text-[11px] text-slate-300">
                {lang === 'nl'
                  ? 'Zonder actieve eHealth Informed Consent (IC) blokkeert de Belgische eHealth-kluis elke toegang tot Vitalink/SumEHR en de Vlaamse eHealth Hub.'
                  : 'Without active eHealth Informed Consent (IC), the Belgian eHealth Vault blocks any access to Vitalink/SumEHR or the Hub.'}
              </div>
            )}
          </div>
          <button
            type="button"
            disabled={!adtDone}
            onClick={handleSignConsent}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              consentDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : adtDone
                ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            {consentDone
              ? lang === 'nl'
                ? 'eHealth IC Actief ✓'
                : 'eHealth IC Active ✓'
              : lang === 'nl'
              ? 'Registreer eHealth IC'
              : 'Register eHealth IC'}
          </button>
        </div>

        {/* Step 1.3: GP SumEHR (Requires Active IC first!) */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-400" />
                3. Vitalink SumEHR
              </span>
              {sumehrDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : !canFetchSumehr ? (
                <Lock className="w-3.5 h-3.5 text-slate-500" />
              ) : null}
            </div>
            <p className="text-[11px] text-slate-400">
              {!canFetchSumehr
                ? lang === 'nl'
                  ? 'Geblokkeerd: je kan de eHealth-kluis/hub niet verbinden zonder actieve IC.'
                  : 'Blocked: cannot connect to eHealth Vault/Hub without active IC.'
                : lang === 'nl'
                ? 'IC is actief! Haal nu het SumEHR van de huisarts op (KMEHR XML).'
                : 'IC is active! Query the GP SumEHR from Vitalink (KMEHR XML).'}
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
            disabled={!canFetchSumehr}
            onClick={handleQuerySumEhr}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              sumehrDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : canFetchSumehr
                ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            {sumehrDone
              ? lang === 'nl'
                ? 'SumEHR Opgehaald ✓'
                : 'SumEHR Retrieved ✓'
              : lang === 'nl'
              ? 'Haal SumEHR op'
              : 'Query GP SumEHR'}
          </button>
        </div>

        {/* Step 1.4: Update Patient Honorific "Markies Nick Hermans" (ADT^A08) */}
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-slate-400" />
                4. Update (ADT^A08)
              </span>
              {updateDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : !sumehrDone ? (
                <Lock className="w-3.5 h-3.5 text-slate-500" />
              ) : null}
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'nl'
                ? `Werk patiënt bij met echte aanspreektitel naar "${previewTargetName}" via HL7v2 ADT^A08.`
                : `Update patient with real honorific to "${previewTargetName}" via HL7v2 ADT^A08.`}
            </p>
            {updateDone && (
              <div className="mt-2 rounded-lg bg-slate-900 border border-slate-800 p-2 text-[11px] font-mono text-slate-200">
                <ContinuityValue category="identity">
                  {formatPatientFullName(state.patient)}
                </ContinuityValue>
              </div>
            )}
          </div>
          <button
            type="button"
            disabled={!sumehrDone}
            onClick={handleUpdateHonorific}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              updateDone
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : sumehrDone
                ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            {updateDone
              ? lang === 'nl'
                ? 'Naam Bijgewerkt (ADT^A08) ✓'
                : 'Name Updated (ADT^A08) ✓'
              : lang === 'nl'
              ? `Update → ${previewTargetName}`
              : `Update → ${previewTargetName}`}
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
  const [phoneUnlocked, setPhoneUnlocked] = useState(false);
  const [eyePopup, setEyePopup] = useState(false);

  const handleCapture = () => {
    if (!phoneUnlocked) {
      setPhoneUnlocked(true);
      return;
    }
    const firstShot = !stowDone;
    triggerMessages(2, ['stow_rs']);
    if (firstShot) setEyePopup(true);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {eyePopup && (
        <GagPopup
          file="popup-eye-agony.webp"
          lang={lang}
          title={lang === 'nl' ? '📸 Klik! "Zeg eens cheese…"' : '📸 Click! "Say cheese…"'}
          caption={
            lang === 'nl'
              ? 'De patiënt was iets minder enthousiast over de fotoshoot dan de arts.'
              : 'The patient was slightly less excited about the photo shoot than the doctor.'
          }
          onClose={() => setEyePopup(false)}
        />
      )}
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

          {phoneUnlocked || stowDone ? (
            <EyePhotoVisual captured={stowDone} />
          ) : (
            <DoctorLockScreen doctor={state.staff.ophthalmologist} onUnlock={() => setPhoneUnlocked(true)} />
          )}

          <div className="mt-2 rounded-lg bg-slate-900 border border-slate-800 p-2 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Patient:</span>
              <ContinuityValue category="identity" className="font-mono">
                {formatPatientFullName(state.patient)} ({state.patient.uzlPid})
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
          onClick={handleCapture}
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
            : !phoneUnlocked
            ? lang === 'nl'
              ? 'Ontgrendel smartphone van de arts 🔓'
              : "Unlock the doctor's phone 🔓"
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
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Aanvrager:</span>
              <span className="text-white font-medium text-right">{state.staff.ophthalmologist}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">
                {lang === 'nl' ? 'Verwijzend GP (PV1-8/OBR-28):' : 'Referring GP (PV1-8/OBR-28):'}
              </span>
              <span className="text-slate-200 font-medium text-right truncate max-w-[210px]">
                {state.patient.gpName.split('(')[0].trim()}
              </span>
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
