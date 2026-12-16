import React from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Languages,
  Sparkles,
  Wrench,
  Check,
} from 'lucide-react';
import { ACTS } from '../data/defaults';
import { t } from '../data/i18n';
import { useJourney } from '../context/JourneyContext';
import { ContinuityCategory } from '../types/journey';

export const TopBar: React.FC = () => {
  const {
    state,
    steps,
    currentStep,
    goToStep,
    prevStep,
    nextStep,
    isStepComplete,
    continuityFilters,
    toggleContinuityFilter,
    setHoveredContinuity,
    lang,
    setLang,
    presenterMode,
    togglePresenterMode,
    setEditModalOpen,
    autoSolveCurrentStep,
  } = useJourney();

  const { patient } = state;

  const badges: Array<{
    cat: ContinuityCategory;
    dot: string;
    activeStyle: string;
    label: string;
  }> = [
    {
      cat: 'identity',
      dot: 'bg-blue-400',
      activeStyle: 'bg-blue-500/20 border-blue-400/70 text-blue-100 shadow-sm shadow-blue-500/20',
      label: t(lang, 'badgeIdentity'),
    },
    {
      cat: 'order',
      dot: 'bg-amber-400',
      activeStyle: 'bg-amber-500/20 border-amber-400/70 text-amber-100 shadow-sm shadow-amber-500/20',
      label: t(lang, 'badgeOrder'),
    },
    {
      cat: 'alert',
      dot: 'bg-rose-500',
      activeStyle: 'bg-rose-500/20 border-rose-400/70 text-rose-100 shadow-sm shadow-rose-500/20',
      label: t(lang, 'badgeAlert'),
    },
  ];

  return (
    <header className="shrink-0 border-b border-slate-800/90 bg-slate-900/95 backdrop-blur px-3 py-2 flex flex-col gap-2 z-20">
      {/* Row 1: Brand + 6-Act Stepper + Prev/Next */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 rounded-lg bg-gradient-to-br from-sky-500/20 to-emerald-500/20 border border-sky-400/40 px-2.5 py-1">
            <Activity className="w-4 h-4 text-sky-400" />
            <span className="font-mono font-bold text-sm tracking-tight text-white">rx4.be</span>
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-slate-100 tracking-wide uppercase">
              The Patient Journey
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-[340px]">
              {t(lang, 'appSubtitle')}
            </div>
          </div>
        </div>

        {/* 6-Act / 15-Step On-Rails Stepper */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5 max-w-full">
          {ACTS.map((act) => {
            const actActive = act.steps.includes(currentStep);
            return (
              <div
                key={act.id}
                className={`flex items-center gap-1 px-1.5 py-1 rounded-lg border transition-colors ${
                  actActive
                    ? 'bg-slate-800/90 border-sky-500/40'
                    : 'bg-slate-950/50 border-slate-800/70'
                }`}
                title={`Act ${act.id}: ${act.title[lang]} (${act.duration})`}
              >
                <span
                  className={`text-[10px] font-bold px-1 select-none ${
                    actActive ? 'text-sky-300' : 'text-slate-500'
                  }`}
                >
                  A{act.id}
                </span>
                {act.steps.map((stepNum) => {
                  const def = steps[stepNum - 1];
                  const isCurrent = currentStep === stepNum;
                  const done = isStepComplete(stepNum);
                  return (
                    <button
                      key={stepNum}
                      type="button"
                      onClick={() => goToStep(stepNum)}
                      title={`${stepNum}. ${def?.title[lang] ?? ''}`}
                      className={`relative w-6 h-6 rounded-md text-[11px] font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/30 scale-105'
                          : done
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                          : def?.isChallenge
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
                          : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80'
                      }`}
                    >
                      {done && !isCurrent ? (
                        <Check className="w-3 h-3" />
                      ) : def?.isChallenge && !isCurrent ? (
                        <Wrench className="w-3 h-3" />
                      ) : (
                        stepNum
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Navigation Prev / Next */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep <= 1}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t(lang, 'prev')}</span>
          </button>
          <span className="text-xs font-mono text-slate-400 px-1">
            {currentStep}/15
          </span>
          <button
            type="button"
            onClick={nextStep}
            disabled={currentStep >= 15}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="hidden md:inline">{t(lang, 'next')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2: Patient Pill + Data Continuity Filter + Controls */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-slate-800/70">
        {/* Live Patient Pill */}
        <button
          type="button"
          onClick={() => setEditModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-slate-800/90 hover:bg-slate-800 border border-slate-700 px-3 py-1 text-xs transition-colors cursor-pointer group"
          title={t(lang, 'editVariables')}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white">
            {patient.firstName} {patient.lastName}
          </span>
          <span className="text-slate-500">·</span>
          <span className="font-mono text-sky-300 text-[11px]">INSZ {patient.insz}</span>
          <span className="text-slate-500 hidden sm:inline">·</span>
          <span className="font-mono text-slate-400 text-[11px] hidden sm:inline">
            {patient.uzlPid} / {patient.hosp2Pid}
          </span>
          <Edit3 className="w-3 h-3 text-slate-400 group-hover:text-sky-300 ml-0.5" />
        </button>

        {/* Data Continuity Toggles */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-medium text-slate-400 mr-1 hidden xl:inline">
            {t(lang, 'continuityLabel')}
          </span>
          {badges.map((b) => {
            const active = continuityFilters[b.cat];
            return (
              <button
                key={b.cat}
                type="button"
                onClick={() => toggleContinuityFilter(b.cat)}
                onMouseEnter={() => setHoveredContinuity(b.cat)}
                onMouseLeave={() => setHoveredContinuity(null)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                  active
                    ? b.activeStyle
                    : 'bg-slate-900 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${b.dot}`} />
                <span>{b.label}</span>
              </button>
            );
          })}
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={autoSolveCurrentStep}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border border-amber-500/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 cursor-pointer"
            title="Auto-complete current step for fast lecturing"
          >
            <Sparkles className="w-3 h-3" />
            <span>{t(lang, 'autoSolve')}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'nl' ? 'en' : 'nl')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            title="Switch language (NL / EN)"
          >
            <Languages className="w-3 h-3 text-sky-400" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={togglePresenterMode}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
              presenterMode
                ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title="Increase fonts & contrast for lecture hall projector"
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">{t(lang, 'presenterMode')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
