export type Language = 'nl' | 'en';

export type ContinuityCategory = 'identity' | 'order' | 'alert';

export type ProtocolType = 'hl7v2' | 'dicom' | 'fhir' | 'xds';

export type PayloadFormat = 'hl7v2' | 'dicom' | 'http-json' | 'xml';

export type MapNodeId =
  | 'home_workshop'
  | 'home_living'
  | 'patient_phone'
  | 'gp_practice'
  | 'uzl_reg'
  | 'uzl_ophth'
  | 'uzl_rad_desk'
  | 'uzl_rx'
  | 'uzl_mri'
  | 'uzl_ct'
  | 'uzl_kws'
  | 'uzl_ris'
  | 'uzl_pacs'
  | 'uzl_fhir'
  | 'ehealth_platform'
  | 'ehealth_hub'
  | 'h2_spoed'
  | 'h2_diag'
  | 'h2_or'
  | 'h2_ward'
  | 'h2_emr'
  | 'h2_lis'
  | 'h2_pacs';

export interface PatientState {
  honorific: string;
  firstName: string;
  lastName: string;
  dob: string; // YYYYMMDD
  sex: 'M' | 'F' | 'O';
  insz: string; // formatted XX.XX.XX-XXX.XX
  inszRaw: string; // 11 digits
  uzlPid: string;
  hosp2Pid: string;
  gpName: string;
}

export interface StaffState {
  ophthalmologist: string;
  radiologist: string;
  edPhysician: string;
  cardiacSurgeon: string;
}

export interface ClinicalState {
  reasonForVisit: string;
  ehealthConsent: boolean;
  rxAccession: string;
  rxStudyUid: string;
  orStudyUid: string;
  mriOrderId: string;
  ctOrderId: string;
  ctAccession: string;
  metalAlertFlag: boolean;
  hospital2Name: string;
}

export interface GlobalState {
  patient: PatientState;
  staff: StaffState;
  clinical: ClinicalState;
}

export interface LocalizedText {
  nl: string;
  en: string;
}

export interface FieldAnnotation {
  id: string;
  token: string;
  fieldCode: string;
  label: string;
  value: string;
  description: LocalizedText;
  provenance: LocalizedText;
  continuity?: ContinuityCategory;
}

export interface WireMessage {
  id: string;
  stepId: number;
  triggerKey: string;
  protocol: ProtocolType;
  format: PayloadFormat;
  typeLabel: string;
  fromNode: MapNodeId;
  toNode: MapNodeId;
  fromLabel: string;
  toLabel: string;
  timestamp: string;
  summary: LocalizedText;
  rawPayload: string;
  annotations: FieldAnnotation[];
  continuityTags: ContinuityCategory[];
}

export interface ActDefinition {
  id: number;
  title: LocalizedText;
  duration: string;
  steps: number[];
}

export interface StepDefinition {
  id: number;
  actId: number;
  title: LocalizedText;
  shortTitle: LocalizedText;
  locationLabel: LocalizedText;
  patientNode: MapNodeId;
  bypassFromNode?: MapNodeId;
  ambulanceFromNode?: MapNodeId;
  isChallenge?: boolean;
  narrative: LocalizedText;
  continuityCallout?: {
    categories: ContinuityCategory[];
    text: LocalizedText;
  };
  requiredTriggers: string[];
}

export interface PacketAnimation {
  id: string;
  protocol: ProtocolType;
  fromNode: MapNodeId;
  toNode: MapNodeId;
  label: string;
  createdAt: number;
}
