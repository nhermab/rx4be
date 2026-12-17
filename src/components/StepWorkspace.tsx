import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Monitor,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ACTS } from '../data/defaults';
import { t } from '../data/i18n';
import { useJourney } from '../context/JourneyContext';
import { ContinuityValue } from './ContinuityValue';
import { GagCorner } from './GagCorner';
import { SlideAidCorner, hasSlideAid } from './SlideAidCorner';
import { Step1Registration, Step2ConsultAndPhoto } from './steps/Act1Steps';
import { Step3RxChallenge, Step4RxAcquire, Step5RadiologistReport } from './steps/Act2Steps';
import { Step6Hospital2Spoed, Step7EdDiagnostics } from './steps/Act3Steps';
import { Step8DigitalOrChallenge, Step9WardAndDischarge } from './steps/Act4Steps';
import { Step10MynexuzMedia, Step11BookKneeMri } from './steps/Act5Steps';
import {
  Step12MobileCheckIn,
  Step13SafetyCatch,
  Step14CtChallenge,
  Step15JourneyRecap,
} from './steps/Act6Steps';

export const StepWorkspace: React.FC = () => {
  const {
    currentStep,
    currentStepDef,
    isStepComplete,
    prevStep,
    nextStep,
    autoSolveCurrentStep,
    lang,
  } = useJourney();

  const act = ACTS.find((a) => a.id === currentStepDef.actId) ?? ACTS[0];
  const unlocked = isStepComplete(currentStep);

  const renderActiveStepUi = () => {
    switch (currentStep) {
      case 1:
        return <Step1Registration />;
      case 2:
        return <Step2ConsultAndPhoto />;
      case 3:
        return <Step3RxChallenge />;
      case 4:
        return <Step4RxAcquire />;
      case 5:
        return <Step5RadiologistReport />;
      case 6:
        return <Step6Hospital2Spoed />;
      case 7:
        return <Step7EdDiagnostics />;
      case 8:
        return <Step8DigitalOrChallenge />;
      case 9:
        return <Step9WardAndDischarge />;
      case 10:
        return <Step10MynexuzMedia />;
      case 11:
        return <Step11BookKneeMri />;
      case 12:
        return <Step12MobileCheckIn />;
      case 13:
        return <Step13SafetyCatch />;
      case 14:
        return <Step14CtChallenge />;
      case 15:
        return <Step15JourneyRecap />;
      default:
        return null;
    }
  };

  return (
    <section className="flex flex-col h-full bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/80 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Monitor className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200 truncate">
            ACT {act.id}: {act.title[lang]}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {currentStepDef.isChallenge && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-semibold">
              <Wrench className="w-3 h-3 text-slate-400" />
              BIOTECHNIEK
            </span>
          )}
          <span className="text-[11px] font-mono text-slate-400">{act.duration}</span>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
        {/* Step Title & Clinical Narrative */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 font-mono text-xs font-bold text-slate-200">
              STEP {currentStep}
            </span>
            <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              {currentStepDef.title[lang]}
            </h1>
          </div>
          <p className="presenter-text-lg text-xs sm:text-[13px] text-slate-300 leading-relaxed">
            {currentStepDef.narrative[lang]}
          </p>
        </div>

        {/* Data Continuity Callout */}
        {currentStepDef.continuityCallout && (
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-start gap-2 text-xs">
            <div className="flex items-center gap-1 shrink-0 pt-0.5">
              {currentStepDef.continuityCallout.categories.map((cat) => (
                <ContinuityValue key={cat} category={cat} className="text-[10px] font-bold">
                  {cat === 'identity' ? 'ID' : cat === 'order' ? 'UID' : 'ALERT'}
                </ContinuityValue>
              ))}
            </div>
            <p className="text-slate-300 text-[11.5px] leading-snug">
              {currentStepDef.continuityCallout.text[lang]}
            </p>
          </div>
        )}

        {/* Active Interactive Mock UI */}
        <div>{renderActiveStepUi()}</div>

        {/* Comic relief + Demo Slide Aid side-by-side */}
        {hasSlideAid(currentStep) ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            <GagCorner key={`gag-${currentStep}`} step={currentStep} lang={lang} />
            <SlideAidCorner key={`slide-${currentStep}`} step={currentStep} lang={lang} />
          </div>
        ) : (
          <GagCorner key={`gag-${currentStep}`} step={currentStep} lang={lang} />
        )}
      </div>

      {/* Sticky Footer Controls */}
      <div className="shrink-0 px-4 py-2.5 border-t border-slate-800 bg-slate-950/95 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-[11px]">
          {unlocked ? (
            <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t(lang, 'stepUnlockedHint')}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t(lang, 'stepLockedHint')}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!unlocked && (
            <button
              type="button"
              onClick={autoSolveCurrentStep}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t(lang, 'autoSolve')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep <= 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'prev')}</span>
          </button>

          {currentStep < 15 && (
            <button
              type="button"
              onClick={nextStep}
              disabled={!unlocked}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed ${
                unlocked
                  ? 'btn-primary-contrast bg-white hover:bg-slate-200 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-500 border border-slate-800'
              }`}
            >
              <span>{t(lang, 'next')}</span>
              {unlocked ? <ArrowRight className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
