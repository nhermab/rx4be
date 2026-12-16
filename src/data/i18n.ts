import { Language } from '../types/journey';

const DICTIONARY = {
  appSubtitle: {
    nl: 'Belgisch eHealth & Medische Beeldvorming Landschap — Thomas More Medische Instrumentatie',
    en: 'Belgian eHealth & Medical Imaging Landscape — Thomas More Medical Instrumentation',
  },
  presenterMode: { nl: 'Presentator', en: 'Presenter' },
  autoSolve: { nl: 'Auto-Invullen', en: 'Auto-Solve' },
  editVariables: { nl: 'Bewerk Patiënt / Variabelen', en: 'Edit Patient / Variables' },
  prev: { nl: 'Vorige', en: 'Previous' },
  next: { nl: 'Volgende', en: 'Continue' },
  finish: { nl: 'Opnieuw / Reset', en: 'Reset Journey' },
  continuityLabel: { nl: 'Data-continuïteit:', en: 'Data Continuity:' },
  badgeIdentity: { nl: 'Patiënt-ID (INSZ / PID)', en: 'Patient Identity (INSZ / PID)' },
  badgeOrder: { nl: 'Order / UID (Accession)', en: 'Order / UID (Accession)' },
  badgeAlert: { nl: 'Klinisch Alarm (Metaal)', en: 'Clinical Alert (Metal)' },
  mapTitle: { nl: 'Patiëntlocatie & Netwerkkaart', en: 'Patient Location & Network Map' },
  workspaceTitle: { nl: 'Actieve Applicatie (Mock UI)', en: 'Active System UI' },
  inspectorTitle: { nl: 'Live Wire & Protocol Inspector', en: 'Live Wire & Protocol Inspector' },
  waitingTraffic: {
    nl: 'Voer de actie in het middenscherm uit om netwerkberichten te genereren.',
    en: 'Complete the action in the center mock UI to trigger live network traffic.',
  },
  thisStep: { nl: 'Deze stap', en: 'This Step' },
  allFired: { nl: 'Alle verzonden', en: 'All Fired' },
  rawPayload: { nl: 'Ruw Netwerkbericht', en: 'Raw Wire Payload' },
  fieldDetails: { nl: 'Veld-uitleg & Herkomst', en: 'Field Tooltip & Provenance' },
  clickFieldHint: {
    nl: 'Klik op een gemarkeerde waarde links voor uitleg en herkomst.',
    en: 'Click any highlighted token on the left to inspect its meaning and provenance.',
  },
  stepLockedHint: {
    nl: 'Voltooi eerst alle acties in het scherm hierboven (of gebruik Auto-Invullen voor snelle demo).',
    en: 'Complete the interactive steps above to unlock Continue (or click Auto-Solve for fast lecturing).',
  },
  stepUnlockedHint: {
    nl: 'Alle transacties verzonden! Klik op Volgende (of →) om verder te gaan.',
    en: 'All transactions completed! Click Continue (or →) to advance.',
  },
  zoneHome: { nl: '1. Thuis / Werkplaats', en: '1. Home / Workshop' },
  zoneGp: { nl: '2. Huisarts (GP)', en: '2. GP Practice (Huisarts)' },
  zoneUzl: { nl: '3. Ziekenhuis 1: UZ Leuven', en: '3. Hospital 1: UZ Leuven' },
  zoneEhealth: { nl: '4. Belgische eHealth Cloud', en: '4. Belgian eHealth Cloud' },
  zoneH2: { nl: '5. Ziekenhuis 2:', en: '5. Hospital 2:' },
} as const;

export type DictKey = keyof typeof DICTIONARY;

export function t(lang: Language, key: DictKey): string {
  return DICTIONARY[key][lang];
}
