import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Info, Play, Terminal } from 'lucide-react';
import { t } from '../data/i18n';
import { useJourney } from '../context/JourneyContext';
import { FieldAnnotation, ProtocolType, WireMessage } from '../types/journey';
import { PayloadHighlighter } from './PayloadHighlighter';

const PROTOCOL_DOT: Record<ProtocolType, string> = {
  hl7v2: 'bg-emerald-500',
  dicom: 'bg-sky-400',
  fhir: 'bg-purple-500',
  xds: 'bg-orange-500',
};

export const ProtocolInspector: React.FC = () => {
  const {
    currentStep,
    currentStepMessages,
    allFiredMessages,
    selectedMessageId,
    setSelectedMessageId,
    replayMessage,
    lang,
  } = useJourney();

  const [scope, setScope] = useState<'step' | 'all'>('step');
  const [selectedAnnotation, setSelectedAnnotation] = useState<FieldAnnotation | null>(null);

  const visibleMessages: WireMessage[] =
    scope === 'step' ? currentStepMessages : allFiredMessages;

  const activeMessage = useMemo(() => {
    if (visibleMessages.length === 0) return null;
    return visibleMessages.find((m) => m.id === selectedMessageId) ?? visibleMessages[visibleMessages.length - 1];
  }, [visibleMessages, selectedMessageId]);

  useEffect(() => {
    if (!activeMessage) {
      setSelectedAnnotation(null);
      return;
    }
    setSelectedAnnotation(activeMessage.annotations[0] ?? null);
  }, [activeMessage?.id]);

  return (
    <section className="flex flex-col h-full bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-950/80 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 truncate">
            {t(lang, 'inspectorTitle')}
          </h2>
        </div>

        <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setScope('step')}
            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
              scope === 'step' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t(lang, 'thisStep')} ({currentStepMessages.length})
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
              scope === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t(lang, 'allFired')} ({allFiredMessages.length})
          </button>
        </div>
      </div>

      {/* Message Cards List */}
      <div className="shrink-0 max-h-44 overflow-y-auto p-2 space-y-1.5 border-b border-slate-800 bg-slate-950/40">
        {visibleMessages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 p-3 text-center text-xs text-slate-500">
            {t(lang, 'waitingTraffic')}
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const selected = activeMessage?.id === msg.id;
            return (
              <div
                key={msg.id}
                onClick={() => setSelectedMessageId(msg.id)}
                className={`rounded-lg border px-2.5 py-2 transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-800/90 border-slate-500'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {scope === 'all' && (
                      <span className="text-[10px] font-mono px-1 rounded bg-slate-950 text-slate-400">
                        S{msg.stepId}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border border-slate-700 bg-slate-950 text-slate-200 truncate">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PROTOCOL_DOT[msg.protocol]}`} />
                      <span className="truncate">{msg.typeLabel}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      replayMessage(msg);
                    }}
                    title="Replay packet on Network Map"
                    className="p-1 rounded bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 cursor-pointer shrink-0"
                  >
                    <Play className="w-2.5 h-2.5" />
                  </button>
                </div>

                <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-300 font-medium truncate">
                  <span>{msg.fromLabel}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                  <span>{msg.toLabel}</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                  {msg.summary[lang]}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Split Inspector: Raw Payload + Field Tooltip / Provenance */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        {!activeMessage ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs px-4">
            <Terminal className="w-8 h-8 mb-2 opacity-25" />
            <p>
              {lang === 'nl'
                ? `Stap ${currentStep}: klik een actie links in het ziekenhuisscherm om de live protocol-payload te inspecteren.`
                : `Step ${currentStep}: interact with the mock clinical system to inspect live protocol payloads.`}
            </p>
          </div>
        ) : (
          <>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t(lang, 'rawPayload')} · {activeMessage.timestamp}
                </span>
                <span className="text-[10px] text-slate-400">
                  {activeMessage.annotations.length}{' '}
                  {lang === 'nl' ? 'klikbare velden' : 'clickable fields'}
                </span>
              </div>
              <PayloadHighlighter
                message={activeMessage}
                selectedAnnotationId={selectedAnnotation?.id ?? null}
                onSelectAnnotation={setSelectedAnnotation}
              />
            </div>

            {/* Human-Readable Field Tooltip & Provenance */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                <Info className="w-3.5 h-3.5" />
                <span>{t(lang, 'fieldDetails')}</span>
              </div>

              {selectedAnnotation ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono font-bold text-slate-200 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded">
                      {selectedAnnotation.fieldCode}
                    </span>
                    <span className="font-semibold text-white">
                      {selectedAnnotation.label}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 break-all">
                    {selectedAnnotation.value}
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedAnnotation.description[lang]}
                  </p>
                  <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-1.5">
                    <span className="font-semibold text-slate-300">
                      {lang === 'nl' ? 'Herkomst: ' : 'Provenance: '}
                    </span>
                    {selectedAnnotation.provenance[lang]}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">{t(lang, 'clickFieldHint')}</p>
              )}

              {/* Quick Chips for All Annotations in This Message */}
              {activeMessage.annotations.length > 1 && (
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1">
                  {activeMessage.annotations.map((ann) => (
                    <button
                      key={ann.id}
                      type="button"
                      onClick={() => setSelectedAnnotation(ann)}
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border cursor-pointer ${
                        selectedAnnotation?.id === ann.id
                          ? 'bg-slate-800 border-slate-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {ann.fieldCode}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
