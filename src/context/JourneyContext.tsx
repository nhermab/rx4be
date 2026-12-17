import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { buildSteps, DEFAULT_STATE } from '../data/defaults';
import { buildAllMessages, buildMessagesForStep } from '../data/messages';
import {
  ClinicalState,
  ContinuityCategory,
  GlobalState,
  Language,
  PacketAnimation,
  PatientState,
  StaffState,
  StepDefinition,
  WireMessage,
} from '../types/journey';

interface JourneyContextValue {
  state: GlobalState;
  updatePatient: (patch: Partial<PatientState>) => void;
  updateStaff: (patch: Partial<StaffState>) => void;
  updateClinical: (patch: Partial<ClinicalState>) => void;
  resetAll: (openEditAfter?: boolean) => void;

  steps: StepDefinition[];
  currentStep: number;
  currentStepDef: StepDefinition;
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  triggeredKeys: Record<number, string[]>;
  triggerMessages: (stepId: number, keys: string[]) => void;
  isTriggered: (stepId: number, key: string) => boolean;
  isStepComplete: (stepId: number) => boolean;

  currentStepMessages: WireMessage[];
  allFiredMessages: WireMessage[];
  selectedMessageId: string | null;
  setSelectedMessageId: (id: string | null) => void;
  replayMessage: (msg: WireMessage) => void;
  packetAnimations: PacketAnimation[];

  continuityFilters: Record<ContinuityCategory, boolean>;
  toggleContinuityFilter: (cat: ContinuityCategory) => void;
  hoveredContinuity: ContinuityCategory | null;
  setHoveredContinuity: (cat: ContinuityCategory | null) => void;
  isContinuityActive: (cat?: ContinuityCategory) => boolean;

  lang: Language;
  setLang: (lang: Language) => void;
  theme: 'projector' | 'dark';
  toggleTheme: () => void;
  presenterMode: boolean;
  togglePresenterMode: () => void;
  editModalOpen: boolean;
  setEditModalOpen: (open: boolean) => void;

  autoSolveSignal: { stepId: number; nonce: number };
  autoSolveCurrentStep: () => void;
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

function normalizeInszRaw(val: string): string {
  return val.replace(/\D/g, '').slice(0, 11);
}

function formatInszFromRaw(raw: string): string {
  const d = normalizeInszRaw(raw);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 6) return `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4)}`;
  if (d.length <= 9) return `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4, 6)}-${d.slice(6, 9)}.${d.slice(9, 11)}`;
}

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GlobalState>(DEFAULT_STATE);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [triggeredKeys, setTriggeredKeys] = useState<Record<number, string[]>>({});
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [packetAnimations, setPacketAnimations] = useState<PacketAnimation[]>([]);
  const [continuityFilters, setContinuityFilters] = useState<Record<ContinuityCategory, boolean>>({
    identity: true,
    order: true,
    alert: true,
  });
  const [hoveredContinuity, setHoveredContinuity] = useState<ContinuityCategory | null>(null);
  const [lang, setLang] = useState<Language>('nl');
  const [theme, setTheme] = useState<'projector' | 'dark'>('projector');
  const [presenterMode, setPresenterMode] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [autoSolveSignal, setAutoSolveSignal] = useState<{ stepId: number; nonce: number }>({
    stepId: 0,
    nonce: 0,
  });

  const steps = useMemo(() => buildSteps(state), [state]);
  const currentStepDef = steps[currentStep - 1] ?? steps[0];

  const allStepDefinitionsMessages = useMemo(() => buildAllMessages(state), [state]);
  const currentStepAllMessages = useMemo(
    () => buildMessagesForStep(currentStep, state),
    [currentStep, state]
  );

  const currentStepMessages = useMemo(() => {
    const keys = triggeredKeys[currentStep] ?? [];
    return currentStepAllMessages.filter((m) => keys.includes(m.triggerKey));
  }, [currentStepAllMessages, triggeredKeys, currentStep]);

  const allFiredMessages = useMemo(() => {
    return allStepDefinitionsMessages.filter((m) => {
      const keys = triggeredKeys[m.stepId] ?? [];
      return keys.includes(m.triggerKey);
    });
  }, [allStepDefinitionsMessages, triggeredKeys]);

  const updatePatient = useCallback((patch: Partial<PatientState>) => {
    setState((prev) => {
      const next = { ...prev.patient, ...patch };
      if (patch.insz !== undefined && patch.inszRaw === undefined) {
        next.inszRaw = normalizeInszRaw(patch.insz);
      } else if (patch.inszRaw !== undefined && patch.insz === undefined) {
        next.inszRaw = normalizeInszRaw(patch.inszRaw);
        next.insz = formatInszFromRaw(next.inszRaw);
      }
      return { ...prev, patient: next };
    });
  }, []);

  const updateStaff = useCallback((patch: Partial<StaffState>) => {
    setState((prev) => ({ ...prev, staff: { ...prev.staff, ...patch } }));
  }, []);

  const updateClinical = useCallback((patch: Partial<ClinicalState>) => {
    setState((prev) => ({ ...prev, clinical: { ...prev.clinical, ...patch } }));
  }, []);

  const spawnPackets = useCallback((msgs: WireMessage[]) => {
    if (msgs.length === 0) return;
    const now = Date.now();
    const newPackets: PacketAnimation[] = msgs.map((m, idx) => ({
      id: `${m.id}-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      protocol: m.protocol,
      fromNode: m.fromNode,
      toNode: m.toNode,
      label: m.typeLabel.split(' ')[0],
      createdAt: now + idx * 180,
    }));
    setPacketAnimations((prev) => [...prev.slice(-8), ...newPackets]);
    setTimeout(() => {
      const cutoff = Date.now() - 2400;
      setPacketAnimations((prev) => prev.filter((p) => p.createdAt > cutoff));
    }, 2600);
  }, []);

  const triggerMessages = useCallback(
    (stepId: number, keys: string[]) => {
      setTriggeredKeys((prev) => {
        const existing = prev[stepId] ?? [];
        const merged = Array.from(new Set([...existing, ...keys]));
        return { ...prev, [stepId]: merged };
      });
      const stepMsgs = buildMessagesForStep(stepId, state).filter((m) => keys.includes(m.triggerKey));
      if (stepMsgs.length > 0) {
        setSelectedMessageId(stepMsgs[stepMsgs.length - 1].id);
        spawnPackets(stepMsgs);
      }
    },
    [state, spawnPackets]
  );

  const replayMessage = useCallback(
    (msg: WireMessage) => {
      setSelectedMessageId(msg.id);
      spawnPackets([msg]);
    },
    [spawnPackets]
  );

  const isTriggered = useCallback(
    (stepId: number, key: string) => {
      return (triggeredKeys[stepId] ?? []).includes(key);
    },
    [triggeredKeys]
  );

  const isStepComplete = useCallback(
    (stepId: number) => {
      const def = steps.find((s) => s.id === stepId);
      if (!def) return false;
      const keys = triggeredKeys[stepId] ?? [];
      return def.requiredTriggers.every((req) => keys.includes(req));
    },
    [steps, triggeredKeys]
  );

  const goToStep = useCallback(
    (step: number) => {
      const clamped = Math.max(1, Math.min(15, step));
      setCurrentStep(clamped);
      const existingKeys = triggeredKeys[clamped] ?? [];
      const msgs = buildMessagesForStep(clamped, state).filter((m) =>
        existingKeys.includes(m.triggerKey)
      );
      setSelectedMessageId(msgs.length > 0 ? msgs[msgs.length - 1].id : null);
    },
    [triggeredKeys, state]
  );

  const nextStep = useCallback(() => {
    goToStep(currentStep + 1);
  }, [currentStep, goToStep]);

  const prevStep = useCallback(() => {
    goToStep(currentStep - 1);
  }, [currentStep, goToStep]);

  const autoSolveCurrentStep = useCallback(() => {
    const def = steps[currentStep - 1];
    if (!def) return;
    if (currentStep === 1) {
      updatePatient({ honorific: state.patient.honorific.trim() || 'Markies' });
      updateClinical({ ehealthConsent: true });
    }
    if (currentStep === 5 || currentStep >= 13) {
      updateClinical({ metalAlertFlag: true });
    }
    setAutoSolveSignal((prev) => ({ stepId: currentStep, nonce: prev.nonce + 1 }));
    triggerMessages(currentStep, def.requiredTriggers);
  }, [currentStep, state.patient.honorific, steps, triggerMessages, updateClinical, updatePatient]);

  const resetAll = useCallback((openEditAfter = false) => {
    setState(DEFAULT_STATE);
    setTriggeredKeys({});
    setSelectedMessageId(null);
    setPacketAnimations([]);
    setCurrentStep(1);
    setAutoSolveSignal({ stepId: 0, nonce: 0 });
    if (openEditAfter) {
      setEditModalOpen(true);
    }
  }, []);

  const toggleContinuityFilter = useCallback((cat: ContinuityCategory) => {
    setContinuityFilters((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }, []);

  const isContinuityActive = useCallback(
    (cat?: ContinuityCategory) => {
      if (!cat) return false;
      return continuityFilters[cat] || hoveredContinuity === cat;
    },
    [continuityFilters, hoveredContinuity]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'projector' ? 'dark' : 'projector'));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('theme-projector', theme === 'projector');
  }, [theme]);

  const togglePresenterMode = useCallback(() => {
    setPresenterMode((prev) => !prev);
  }, []);

  // Keyboard navigation (← / →) ignoring active form inputs and modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(currentStep - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStep, editModalOpen, goToStep]);

  const value: JourneyContextValue = {
    state,
    updatePatient,
    updateStaff,
    updateClinical,
    resetAll,
    steps,
    currentStep,
    currentStepDef,
    goToStep,
    nextStep,
    prevStep,
    triggeredKeys,
    triggerMessages,
    isTriggered,
    isStepComplete,
    currentStepMessages,
    allFiredMessages,
    selectedMessageId,
    setSelectedMessageId,
    replayMessage,
    packetAnimations,
    continuityFilters,
    toggleContinuityFilter,
    hoveredContinuity,
    setHoveredContinuity,
    isContinuityActive,
    lang,
    setLang,
    theme,
    toggleTheme,
    presenterMode,
    togglePresenterMode,
    editModalOpen,
    setEditModalOpen,
    autoSolveSignal,
    autoSolveCurrentStep,
  };

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
};

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext);
  if (!ctx) throw new Error('useJourney must be used within JourneyProvider');
  return ctx;
}
