import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileSignature,
  RefreshCw,
  Server,
  UploadCloud,
  Wrench,
  ZoomIn,
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { formatPatientFullName } from '../../data/defaults';
import { ContinuityValue } from '../ContinuityValue';
import { OrbitXrayVisual } from '../visuals/MedicalVisuals';

export const Step3RxChallenge: React.FC = () => {
  const { triggerMessages, isTriggered, lang, autoSolveSignal } = useJourney();

  const [localAe, setLocalAe] = useState('UZL_RX_RM02');
  const [mwlIp, setMwlIp] = useState('10.42.10.20');
  const [mwlPort, setMwlPort] = useState('105'); // Fault #1: should be 104
  const [mwlAe, setMwlAe] = useState('UZL_RIS_MWL');

  const [pacsIp, setPacsIp] = useState('10.42.10.99'); // Fault #2: should be 10.42.10.50
  const [pacsPort, setPacsPort] = useState('11112');
  const [pacsAe, setPacsAe] = useState('UZL_PACS_SC'); // Fault #3: should be UZL_PACS_SCP

  const [mwlLog, setMwlLog] = useState<string>(
    'A-ASSOCIATE-RJ: TCP Connection Refused on 10.42.10.20:105'
  );
  const [pacsLog, setPacsLog] = useState<string>(
    'A-ASSOCIATE-RJ: Unreachable IP or Called AE Title Not Recognized'
  );

  const mwlOk = isTriggered(3, 'cecho_mwl');
  const pacsOk = isTriggered(3, 'cecho_pacs');

  useEffect(() => {
    if (autoSolveSignal.stepId === 3 && autoSolveSignal.nonce > 0) {
      setLocalAe('UZL_RX_RM02');
      setMwlIp('10.42.10.20');
      setMwlPort('104');
      setMwlAe('UZL_RIS_MWL');
      setPacsIp('10.42.10.50');
      setPacsPort('11112');
      setPacsAe('UZL_PACS_SCP');
      setMwlLog('C-ECHO-RSP: 0x0000 Success (Association Accepted)');
      setPacsLog('C-ECHO-RSP: 0x0000 Success (PACS Ready for C-STORE)');
    }
  }, [autoSolveSignal]);

  const testMwlEcho = () => {
    if (localAe.trim() !== 'UZL_RX_RM02') {
      setMwlLog(`A-ASSOCIATE-RJ: Calling AE "${localAe}" rejected by RIS whitelist`);
      return;
    }
    if (mwlIp.trim() !== '10.42.10.20') {
      setMwlLog(`TCP Timeout: Host ${mwlIp} unreachable`);
      return;
    }
    if (mwlPort.trim() !== '104') {
      setMwlLog(`TCP Connection Refused on Port ${mwlPort} (Hint: standard DICOM port)`);
      return;
    }
    if (mwlAe.trim() !== 'UZL_RIS_MWL') {
      setMwlLog(`A-ASSOCIATE-RJ: Called AE Title "${mwlAe}" Not Recognized`);
      return;
    }
    setMwlLog('C-ECHO-RSP: 0x0000 Success (Association Accepted)');
    triggerMessages(3, ['cecho_mwl']);
  };

  const testPacsEcho = () => {
    if (localAe.trim() !== 'UZL_RX_RM02') {
      setPacsLog(`A-ASSOCIATE-RJ: Calling AE "${localAe}" rejected by PACS`);
      return;
    }
    if (pacsIp.trim() !== '10.42.10.50') {
      setPacsLog(`TCP Timeout: Cannot reach ${pacsIp} on Radiology VLAN`);
      return;
    }
    if (pacsPort.trim() !== '11112') {
      setPacsLog(`TCP Connection Refused on Port ${pacsPort}`);
      return;
    }
    if (pacsAe.trim() !== 'UZL_PACS_SCP') {
      setPacsLog(`A-ASSOCIATE-RJ: Called AE Title "${pacsAe}" Not Recognized`);
      return;
    }
    setPacsLog('C-ECHO-RSP: 0x0000 Success (PACS Ready for C-STORE)');
    triggerMessages(3, ['cecho_pacs']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      {/* IT Spec Sheet Sidebar */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs space-y-2.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-200">
          <Wrench className="w-4 h-4 text-slate-400" />
          <span>UZ Leuven IT Spec Sheet</span>
        </div>
        <p className="text-[11px] text-slate-400">
          {lang === 'nl'
            ? 'Vind de 3 fouten in het RX-toestel en verifieer beide verbindingen met C-ECHO:'
            : 'Find the 3 faults in the RX modality config and verify both links via C-ECHO:'}
        </p>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 font-mono text-[11px] space-y-1.5 text-slate-300">
          <div>
            <span className="text-slate-500">Local AE: </span>
            <span className="text-white font-semibold">UZL_RX_RM02</span>
          </div>
          <div className="border-t border-slate-800 pt-1.5">
            <div className="text-white font-bold">MWL Server (RIS):</div>
            <div>IP: 10.42.10.20</div>
            <div>Port: 104</div>
            <div>AE: UZL_RIS_MWL</div>
          </div>
          <div className="border-t border-slate-800 pt-1.5">
            <div className="text-white font-bold">PACS Archive:</div>
            <div>IP: 10.42.10.50</div>
            <div>Port: 11112</div>
            <div>AE: UZL_PACS_SCP</div>
          </div>
        </div>
      </div>

      {/* Modality Service Console */}
      <div className="lg:col-span-2 rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-slate-200 flex items-center gap-1.5">
            <Server className="w-4 h-4 text-slate-400" />
            RX Room 2 — DICOM Service Console
          </span>
          <span
            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${
              mwlOk && pacsOk
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
            }`}
          >
            {mwlOk && pacsOk ? 'ONLINE (C-ECHO OK)' : 'DICOM ASSOCIATION REJECTED'}
          </span>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] text-slate-400">Local Modality AE Title</span>
          <input
            type="text"
            value={localAe}
            onChange={(e) => setLocalAe(e.target.value)}
            className="w-full rounded bg-slate-900 border border-slate-700 px-2.5 py-1 font-mono text-white"
          />
        </label>

        {/* MWL Config */}
        <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-200">1. RIS Modality Worklist (MWL)</span>
            {mwlOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <input
              value={mwlIp}
              onChange={(e) => setMwlIp(e.target.value)}
              placeholder="IP"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
            <input
              value={mwlPort}
              onChange={(e) => setMwlPort(e.target.value)}
              placeholder="Port"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
            <input
              value={mwlAe}
              onChange={(e) => setMwlAe(e.target.value)}
              placeholder="AE Title"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className={`font-mono text-[11px] ${mwlOk ? 'text-emerald-300' : 'text-rose-300'}`}>
              {mwlLog}
            </span>
            <button
              type="button"
              onClick={testMwlEcho}
              className={`px-3 py-1 rounded font-bold text-[11px] cursor-pointer ${
                mwlOk
                  ? 'bg-slate-800 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              Run DICOM C-ECHO (MWL)
            </button>
          </div>
        </div>

        {/* PACS Config */}
        <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-200">2. PACS Archive SCP</span>
            {pacsOk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <input
              value={pacsIp}
              onChange={(e) => setPacsIp(e.target.value)}
              placeholder="IP"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
            <input
              value={pacsPort}
              onChange={(e) => setPacsPort(e.target.value)}
              placeholder="Port"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
            <input
              value={pacsAe}
              onChange={(e) => setPacsAe(e.target.value)}
              placeholder="AE Title"
              className="rounded bg-slate-950 border border-slate-700 px-2 py-1 text-white"
            />
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className={`font-mono text-[11px] ${pacsOk ? 'text-emerald-300' : 'text-rose-300'}`}>
              {pacsLog}
            </span>
            <button
              type="button"
              onClick={testPacsEcho}
              className={`px-3 py-1 rounded font-bold text-[11px] cursor-pointer ${
                pacsOk
                  ? 'bg-slate-800 border border-slate-700 text-slate-400'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              Run DICOM C-ECHO (PACS)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Step4RxAcquire: React.FC = () => {
  const { state, triggerMessages, isTriggered, lang, autoSolveSignal } = useJourney();
  const [exposed, setExposed] = useState(false);

  const cfindDone = isTriggered(4, 'cfind_mwl');
  const cstoreDone = isTriggered(4, 'cstore_rx');

  useEffect(() => {
    if (autoSolveSignal.stepId === 4 && autoSolveSignal.nonce > 0) {
      setExposed(true);
    }
  }, [autoSolveSignal]);

  return (
    <div className="space-y-3">
      {/* Worklist Query Section */}
      <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-200 font-mono">
            RX Modality Console (UZL_RX_RM02)
          </span>
          <button
            type="button"
            onClick={() => triggerMessages(4, ['cfind_mwl'])}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
              cfindDone
                ? 'bg-slate-900 border border-slate-700 text-slate-400'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {cfindDone
                ? 'Worklist Loaded ✓'
                : lang === 'nl'
                ? 'Vernieuw Werklijst (C-FIND)'
                : 'Refresh Worklist (C-FIND)'}
            </span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 text-[11px]">
              <tr>
                <th className="px-2.5 py-1.5">Patient</th>
                <th className="px-2.5 py-1.5">PID</th>
                <th className="px-2.5 py-1.5">AccessionNumber</th>
                <th className="px-2.5 py-1.5">Referring (0008,0090)</th>
                <th className="px-2.5 py-1.5">Procedure</th>
              </tr>
            </thead>
            <tbody className="bg-slate-950/60">
              {!cfindDone ? (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-slate-500">
                    {lang === 'nl'
                      ? 'Werklijst leeg — klik op "Vernieuw Werklijst (C-FIND)".'
                      : 'Worklist empty — click "Refresh Worklist (C-FIND)".'}
                  </td>
                </tr>
              ) : (
                <tr className="bg-slate-900/90 text-slate-100">
                  <td className="px-2.5 py-2 font-semibold">
                    {state.patient.lastName.toUpperCase()}, {state.patient.firstName}
                  </td>
                  <td className="px-2.5 py-2 font-mono">
                    <ContinuityValue category="identity">{state.patient.uzlPid}</ContinuityValue>
                  </td>
                  <td className="px-2.5 py-2 font-mono">
                    <ContinuityValue category="order">{state.clinical.rxAccession}</ContinuityValue>
                  </td>
                  <td className="px-2.5 py-2 text-slate-300">
                    {state.patient.gpName.split('(')[0].trim()}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-slate-200">RX_ORBIT (DX)</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Acquire & Store */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          {exposed ? (
            <OrbitXrayVisual showAnnotation={false} />
          ) : (
            <div className="h-44 rounded-lg border border-dashed border-slate-800 bg-slate-950 flex flex-col items-center justify-center text-xs text-slate-500 p-4 text-center">
              <span>
                {lang === 'nl'
                  ? 'Selecteer patiënt uit MWL en klik op "Expose / Acquire RX"'
                  : 'Pull patient via C-FIND then click "Expose / Acquire RX"'}
              </span>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between gap-2.5 text-xs">
          <div className="space-y-1.5">
            <div className="font-bold text-slate-200">Acquisition &amp; PACS Transfer</div>
            <div className="font-mono text-[11px] text-slate-400">
              StudyUID:{' '}
              <ContinuityValue category="order" className="break-all">
                {state.clinical.rxStudyUid}
              </ContinuityValue>
            </div>
            {cstoreDone && (
              <div className="rounded bg-emerald-500/15 border border-emerald-500/40 p-2 text-emerald-200 font-mono text-[11px]">
                ✓ 2/2 SOP Instances Stored to UZL_PACS_SCP
              </div>
            )}
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={!cfindDone}
              onClick={() => setExposed(true)}
              className={`w-full py-2 px-3 rounded-lg font-bold cursor-pointer disabled:cursor-not-allowed ${
                exposed
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : cfindDone
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  : 'bg-slate-900 text-slate-600 border border-slate-800'
              }`}
            >
              {exposed ? 'RX Acquired ✓' : 'Expose / Acquire RX'}
            </button>
            <button
              type="button"
              disabled={!exposed}
              onClick={() => triggerMessages(4, ['cstore_rx'])}
              className={`w-full py-2 px-3 rounded-lg font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed ${
                cstoreDone
                  ? 'bg-slate-900 border border-slate-700 text-slate-400'
                  : exposed
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  : 'bg-slate-900 text-slate-600 border border-slate-800'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>{cstoreDone ? 'Sent to PACS ✓' : 'Send to PACS (C-STORE)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Step5RadiologistReport: React.FC = () => {
  const { state, updateClinical, triggerMessages, isTriggered, lang } = useJourney();
  const [zoomed, setZoomed] = useState(false);
  const [inverted, setInverted] = useState(false);
  const [showGpPreview, setShowGpPreview] = useState(false);
  const [reportText, setReportText] = useState(
    'Klein radio-opaak metaalfragment zichtbaar thv rechter orbita / vasculaire zone. Risico op migratie. Geen MRI uitvoeren.'
  );

  const done = isTriggered(5, 'oru_rx') && isTriggered(5, 'xds_rx');

  const handleFinalize = () => {
    updateClinical({ metalAlertFlag: true });
    triggerMessages(5, ['oru_rx', 'xds_rx']);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {/* PACS Diagnostic Viewer */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-200">PACS Diagnostic Viewer</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <ZoomIn className="w-3 h-3" />
              Zoom
            </button>
            <button
              type="button"
              onClick={() => setInverted((i) => !i)}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
            >
              Invert W/L
            </button>
          </div>
        </div>
        <OrbitXrayVisual zoomed={zoomed} inverted={inverted} showAnnotation />
      </div>

      {/* RIS Reporting + GP PACSonWEB Preview */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between gap-2.5 text-xs">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-200">RIS on Web — {state.staff.radiologist}</span>
            <ContinuityValue category="order" className="font-mono text-[10px]">
              {state.clinical.rxAccession}
            </ContinuityValue>
          </div>

          <textarea
            rows={4}
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-rose-500/45 p-2 text-rose-100 text-xs focus:outline-none focus:border-rose-400"
          />

          {done && (
            <div className="space-y-1.5">
              <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 p-2 text-[11px] text-emerald-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  ORU^R01 + XDS.b ITI-41 gepubliceerd op Vlaamse eHealth Hub!
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowGpPreview((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {showGpPreview
                    ? 'Verberg GP PACSonWEB'
                    : `Preview in GP PACSonWEB (${state.patient.gpName.split('(')[0].trim()})`}
                </span>
              </button>
              {showGpPreview && (
                <div className="rounded-lg bg-slate-900 border border-slate-700 p-2 text-[11px] text-slate-200">
                  <div className="font-bold text-white">PACSonWEB GP Portal</div>
                  <div>
                    Patiënt {formatPatientFullName(state.patient)} · RX Schedel/Orbita
                    beschikbaar met melding: <span className="text-rose-300 font-semibold">Metaalsplinter</span>.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleFinalize}
          className={`w-full py-2 px-3 rounded-lg font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            done
              ? 'bg-slate-900 border border-slate-700 text-slate-400'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          <FileSignature className="w-4 h-4" />
          <span>
            {done
              ? lang === 'nl'
                ? 'Verslag Ondertekend & Gepubliceerd ✓'
                : 'Report Signed & Published ✓'
              : lang === 'nl'
              ? 'Onderteken Verslag (ORU^R01 + eHealth Hub)'
              : 'Sign & Finalize Report (ORU^R01 + XDS.b)'}
          </span>
        </button>
      </div>
    </div>
  );
};
