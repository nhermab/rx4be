import React from 'react';
import { useJourney } from '../context/JourneyContext';
import { ContinuityCategory, FieldAnnotation, WireMessage } from '../types/journey';

interface PayloadHighlighterProps {
  message: WireMessage;
  selectedAnnotationId: string | null;
  onSelectAnnotation: (ann: FieldAnnotation) => void;
}

function getContinuityChipClass(cat?: ContinuityCategory, active?: boolean, selected?: boolean): string {
  if (selected) {
    return 'bg-sky-500/35 border-sky-300 text-white ring-1 ring-sky-300';
  }
  if (cat && active) {
    if (cat === 'identity') return 'continuity-identity border';
    if (cat === 'order') return 'continuity-order border';
    if (cat === 'alert') return 'continuity-alert border';
  }
  return 'bg-slate-800/80 border-slate-700/80 text-slate-100 hover:border-sky-400/70 hover:bg-slate-800';
}

export const PayloadHighlighter: React.FC<PayloadHighlighterProps> = ({
  message,
  selectedAnnotationId,
  onSelectAnnotation,
}) => {
  const { isContinuityActive, setHoveredContinuity } = useJourney();

  const renderLineWithAnnotations = (line: string, lineIdx: number) => {
    const matches: Array<{ start: number; end: number; ann: FieldAnnotation }> = [];
    for (const ann of message.annotations) {
      if (!ann.token) continue;
      let searchFrom = 0;
      while (searchFrom < line.length) {
        const idx = line.indexOf(ann.token, searchFrom);
        if (idx === -1) break;
        const overlaps = matches.some((m) => idx < m.end && idx + ann.token.length > m.start);
        if (!overlaps) {
          matches.push({ start: idx, end: idx + ann.token.length, ann });
        }
        searchFrom = idx + ann.token.length;
      }
    }
    matches.sort((a, b) => a.start - b.start);

    if (matches.length === 0) {
      return renderSyntaxFragment(line, message.format, `${lineIdx}-0`);
    }

    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    matches.forEach((m, idx) => {
      if (m.start > cursor) {
        nodes.push(
          renderSyntaxFragment(line.slice(cursor, m.start), message.format, `${lineIdx}-pre-${idx}`)
        );
      }
      const active = isContinuityActive(m.ann.continuity);
      const isSelected = selectedAnnotationId === m.ann.id;
      nodes.push(
        <button
          key={`${lineIdx}-ann-${m.ann.id}-${idx}`}
          type="button"
          onClick={() => onSelectAnnotation(m.ann)}
          onMouseEnter={() => m.ann.continuity && setHoveredContinuity(m.ann.continuity)}
          onMouseLeave={() => setHoveredContinuity(null)}
          className={`inline rounded px-1 py-0.5 mx-0.5 border text-left font-mono transition-all cursor-pointer ${getContinuityChipClass(
            m.ann.continuity,
            active,
            isSelected
          )}`}
          title={`${m.ann.fieldCode}: ${m.ann.label}`}
        >
          {m.ann.token}
        </button>
      );
      cursor = m.end;
    });
    if (cursor < line.length) {
      nodes.push(renderSyntaxFragment(line.slice(cursor), message.format, `${lineIdx}-tail`));
    }
    return nodes;
  };

  const renderSyntaxFragment = (
    text: string,
    format: WireMessage['format'],
    key: string
  ): React.ReactNode => {
    if (format === 'hl7v2') {
      // Color segment headers & pipes cleanly
      const parts = text.split(/(\|)/);
      return (
        <span key={key}>
          {parts.map((part, i) => {
            if (part === '|') {
              return (
                <span key={i} className="text-slate-500 font-bold">
                  |
                </span>
              );
            }
            if (i === 0 && /^(MSH|EVN|PID|PV1|PV2|ORC|OBR|OBX)/.test(part)) {
              return (
                <span key={i} className="text-cyan-400 font-bold">
                  {part}
                </span>
              );
            }
            return (
              <span key={i} className="text-emerald-200/90">
                {part}
              </span>
            );
          })}
        </span>
      );
    }

    if (format === 'dicom') {
      if (text.startsWith('==') || text.startsWith('--')) {
        return (
          <span key={key} className="text-sky-400 font-bold">
            {text}
          </span>
        );
      }
      const tagMatch = text.match(/^(\([0-9A-F]{4},[0-9A-F]{4}\)\s+\[[A-Z]{2}\]\s+[^=]+=)(.*)$/);
      if (tagMatch) {
        return (
          <span key={key}>
            <span className="text-sky-300">{tagMatch[1]}</span>
            <span className="text-slate-100">{tagMatch[2]}</span>
          </span>
        );
      }
      return (
        <span key={key} className="text-slate-300">
          {text}
        </span>
      );
    }

    if (format === 'http-json') {
      if (/^(GET|POST|HTTP\/1\.1|Host:|Content-Type:|Accept:|Authorization:|X-)/.test(text)) {
        return (
          <span key={key} className="text-purple-300 font-semibold">
            {text}
          </span>
        );
      }
      return (
        <span key={key} className="text-slate-200">
          {text}
        </span>
      );
    }

    // XML
    if (text.trim().startsWith('<!--')) {
      return (
        <span key={key} className="text-amber-300/80 italic">
          {text}
        </span>
      );
    }
    return (
      <span key={key} className="text-orange-200/90">
        {text}
      </span>
    );
  };

  const lines = message.rawPayload.split('\n');

  return (
    <pre className="presenter-mono text-[11px] leading-relaxed font-mono bg-slate-950 border border-slate-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-words">
      {lines.map((line, idx) => (
        <div key={idx} className="min-h-[1.35em]">
          {renderLineWithAnnotations(line, idx)}
        </div>
      ))}
    </pre>
  );
};
