import React from 'react';
import { RotateCcw, Sparkles, UserCog, X } from 'lucide-react';
import { STUDENT_PRESETS } from '../data/defaults';
import { useJourney } from '../context/JourneyContext';

export const PatientEditModal: React.FC = () => {
  const {
    state,
    updatePatient,
    updateStaff,
    updateClinical,
    resetAll,
    editModalOpen,
    setEditModalOpen,
    lang,
  } = useJourney();

  if (!editModalOpen) return null;

  const { patient, staff, clinical } = state;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-slate-300" />
            <div>
              <h2 className="text-sm font-bold text-white">
                {lang === 'nl'
                  ? 'Globale Patiënt-, Arts- & Ziekenhuisvariabelen'
                  : 'Global Patient, Staff & Hospital Variables'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {lang === 'nl'
                  ? 'Elke wijziging wordt live doorgevoerd in alle 15 stappen, UI’s én HL7/DICOM/FHIR-berichten.'
                  : 'Every edit dynamically updates all 15 steps, mock UIs, and raw HL7/DICOM/FHIR payloads.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs">
          {/* Quick Presets */}
          <div className="flex items-center justify-between flex-wrap gap-2 rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-slate-400" />
              {lang === 'nl' ? 'Snelle studenten-presets:' : 'Quick student presets:'}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {STUDENT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => updatePatient(preset.patch)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Fields */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              {lang === 'nl' ? 'Patiëntidentiteit' : 'Patient Identity'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-slate-400">Honorific (Aanspreektitel)</span>
                <input
                  type="text"
                  placeholder="Markies"
                  value={patient.honorific}
                  onChange={(e) => updatePatient({ honorific: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">First Name</span>
                <input
                  type="text"
                  value={patient.firstName}
                  onChange={(e) => updatePatient({ firstName: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Last Name</span>
                <input
                  type="text"
                  value={patient.lastName}
                  onChange={(e) => updatePatient({ lastName: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">INSZ (Rijksregisternummer)</span>
                <input
                  type="text"
                  value={patient.insz}
                  onChange={(e) => updatePatient({ insz: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">DOB (YYYYMMDD)</span>
                <input
                  type="text"
                  value={patient.dob}
                  onChange={(e) => updatePatient({ dob: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">UZ Leuven PID</span>
                <input
                  type="text"
                  value={patient.uzlPid}
                  onChange={(e) => updatePatient({ uzlPid: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Hospital 2 PID</span>
                <input
                  type="text"
                  value={patient.hosp2Pid}
                  onChange={(e) => updatePatient({ hosp2Pid: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 font-mono text-white focus:outline-none focus:border-slate-400"
                />
              </label>
            </div>
          </div>

          {/* Clinical & Hospital Config */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              {lang === 'nl' ? 'Kliniek & Ziekenhuizen' : 'Clinical & Hospitals'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 sm:col-span-2">
                <span className="text-slate-400">Reason for Visit</span>
                <input
                  type="text"
                  value={clinical.reasonForVisit}
                  onChange={(e) => updateClinical({ reasonForVisit: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Partner Hospital 2 Name</span>
                <input
                  type="text"
                  value={clinical.hospital2Name}
                  onChange={(e) => updateClinical({ hospital2Name: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Huisarts (GP)</span>
                <input
                  type="text"
                  value={patient.gpName}
                  onChange={(e) => updatePatient({ gpName: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
            </div>
          </div>

          {/* Physicians */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              {lang === 'nl' ? 'Behandelende Artsen' : 'Physicians'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-slate-400">Ophthalmologist (UZL)</span>
                <input
                  type="text"
                  value={staff.ophthalmologist}
                  onChange={(e) => updateStaff({ ophthalmologist: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Radiologist (UZL)</span>
                <input
                  type="text"
                  value={staff.radiologist}
                  onChange={(e) => updateStaff({ radiologist: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">ED Physician (Hosp 2)</span>
                <input
                  type="text"
                  value={staff.edPhysician}
                  onChange={(e) => updateStaff({ edPhysician: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Cardiac Surgeon (Hosp 2)</span>
                <input
                  type="text"
                  value={staff.cardiacSurgeon}
                  onChange={(e) => updateStaff({ cardiacSurgeon: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-white focus:outline-none focus:border-slate-400"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-800 bg-slate-900/95">
          <button
            type="button"
            onClick={() => resetAll(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'nl' ? 'Reset Alles' : 'Reset Everything'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditModalOpen(false)}
            className="btn-primary-contrast px-4 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-950 font-semibold text-xs cursor-pointer"
          >
            {lang === 'nl' ? 'Opslaan & Sluiten' : 'Save & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
