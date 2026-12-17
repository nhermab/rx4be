import { ActDefinition, GlobalState, PatientState, StepDefinition } from '../types/journey';

export function formatPatientFullName(patient: PatientState): string {
  return [patient.honorific, patient.firstName, patient.lastName].filter(Boolean).join(' ');
}

export const DEFAULT_STATE: GlobalState = {
  patient: {
    honorific: '',
    firstName: 'Nick',
    lastName: 'Hermans',
    dob: '19940514',
    sex: 'M',
    insz: '94.05.14-123.45',
    inszRaw: '94051412345',
    uzlPid: 'UZL-8841209',
    hosp2Pid: 'AZM-309441',
    gpName: 'Dr. Sofie Vermeulen (RIZIV 1-45210-88-004)',
  },
  staff: {
    ophthalmologist: 'Dr. Marc De Vries',
    radiologist: 'Dr. Annelies Jacobs',
    edPhysician: 'Dr. Thomas Peeters',
    cardiacSurgeon: 'Dr. Lucas Van Damme',
  },
  clinical: {
    reasonForVisit: 'Mogelijks metaalsplinter in rechteroog (slijpschijf)',
    ehealthConsent: false,
    rxAccession: 'ACC-UZL-2026-00412',
    rxStudyUid: '1.2.840.113619.2.55.3.604688119.868.170001',
    orStudyUid: '1.2.840.113619.2.55.3.992104412.104.170002',
    mriOrderId: 'ORD-UZL-99102',
    ctOrderId: 'ORD-UZL-99103',
    ctAccession: 'ACC-UZL-2026-00899',
    metalAlertFlag: false,
    hospital2Name: 'AZ Sint-Maarten',
  },
};

export const STUDENT_PRESETS: Array<{ label: string; patch: Partial<GlobalState['patient']> }> = [
  {
    label: 'Nick Hermans (Default)',
    patch: {
      honorific: '',
      firstName: 'Nick',
      lastName: 'Hermans',
      dob: '19940514',
      sex: 'M',
      insz: '94.05.14-123.45',
      inszRaw: '94051412345',
    },
  },
  {
    label: 'Lotte Janssens',
    patch: {
      honorific: '',
      firstName: 'Lotte',
      lastName: 'Janssens',
      dob: '20030921',
      sex: 'F',
      insz: '03.09.21-284.19',
      inszRaw: '03092128419',
    },
  },
  {
    label: 'Bram Maes',
    patch: {
      honorific: '',
      firstName: 'Bram',
      lastName: 'Maes',
      dob: '20021108',
      sex: 'M',
      insz: '02.11.08-411.72',
      inszRaw: '02110841172',
    },
  },
];

export const ACTS: ActDefinition[] = [
  {
    id: 1,
    title: { nl: 'Aankomst & Intake UZ Leuven', en: 'Arrival & Intake at UZ Leuven' },
    duration: '~10 min',
    steps: [1, 2],
  },
  {
    id: 2,
    title: { nl: 'Radiologie RX & Biotechniek #1', en: 'Radiology RX & Biomed #1' },
    duration: '~12 min',
    steps: [3, 4, 5],
  },
  {
    id: 3,
    title: { nl: 'Spoed Ziekenhuis 2 & eHealth', en: 'Hospital 2 ED & eHealth Hub' },
    duration: '~12 min',
    steps: [6, 7],
  },
  {
    id: 4,
    title: { nl: 'Digital OR & Hospitalisatie', en: 'Digital OR & Hospitalization' },
    duration: '~10 min',
    steps: [8, 9],
  },
  {
    id: 5,
    title: { nl: 'Thuis: mynexuzhealth & FHIR', en: 'At Home: mynexuzhealth & FHIR' },
    duration: '~8 min',
    steps: [10, 11],
  },
  {
    id: 6,
    title: { nl: 'Terugkeer, MRI-Catch & CT', en: 'Return, MRI Safety Catch & CT' },
    duration: '~8 min',
    steps: [12, 13, 14, 15],
  },
];

export function buildSteps(state: GlobalState): StepDefinition[] {
  const { patient, staff, clinical } = state;
  const fullName = formatPatientFullName(patient);
  const hosp2 = clinical.hospital2Name;

  return [
    {
      id: 1,
      actId: 1,
      title: {
        nl: 'Het Incident & Inschrijvingen (eID → ADT^A04 → eHealth IC → SumEHR)',
        en: 'The Incident & Registration Desk (eID → ADT^A04 → eHealth IC → SumEHR)',
      },
      shortTitle: { nl: 'Inschrijving & eID', en: 'Registration & eID' },
      locationLabel: {
        nl: 'UZ Leuven → Inschrijvingen (Hoofdingang)',
        en: 'UZ Leuven → Main Registration Desk',
      },
      patientNode: 'uzl_reg',
      narrative: {
        nl: `Na het slijpen van metaal thuis voelt ${fullName} een scherpe pijn in het rechteroog ("${clinical.reasonForVisit}"). Aan Inschrijvingen: (1) lees eerst de eID-chip en stuur ADT^A04 naar de deelsystemen, (2) registreer pas daarna het eHealth Informed Consent (IC), (3) haal vervolgens met actieve IC het GP SumEHR op uit de eHealth-kluis, en (4) werk de patiëntnaam bij naar "Markies Nick Hermans" (ADT^A08).`,
        en: `After grinding metal at home, ${fullName} feels sharp eye pain ("${clinical.reasonForVisit}"). At Registration: (1) load the Belgian eID chip first to broadcast ADT^A04, (2) register eHealth Informed Consent (IC), (3) only then query the eHealth Vault/Vitalink for the GP SumEHR, and (4) update the patient with their real honorific "Markies Nick Hermans" (ADT^A08).`,
      },
      continuityCallout: {
        categories: ['identity'],
        text: {
          nl: `PID-3 koppelt het lokale ziekenhuisnummer (${patient.uzlPid}) aan het nationale INSZ (${patient.insz}). Zonder voorafgaande ADT^A04 en eHealth IC kan er geen data uit de Belgische eHealth-kluis worden opgehaald.`,
          en: `PID-3 binds the local hospital ID (${patient.uzlPid}) to the national Belgian INSZ (${patient.insz}). Without ADT^A04 registration and active eHealth IC first, no eHealth Vault/Hub data can be retrieved.`,
        },
      },
      requiredTriggers: ['adt_a04', 'consent', 'sumehr', 'adt_a08_update'],
    },
    {
      id: 2,
      actId: 1,
      title: {
        nl: 'Oogheelkunde Consult, Companion App Foto & RX Order',
        en: 'Ophthalmology Consult, Companion App Photo & RX Order',
      },
      shortTitle: { nl: 'Oogconsult & STOW-RS', en: 'Eye Consult & STOW' },
      locationLabel: {
        nl: 'UZ Leuven → Raadpleging Oogheelkunde',
        en: 'UZ Leuven → Ophthalmology Consult',
      },
      patientNode: 'uzl_ophth',
      narrative: {
        nl: `${staff.ophthalmologist} onderzoekt het oog, neemt een klinische foto via de beveiligde Physician Companion App (DICOMweb STOW-RS naar PACS) en plaatst in KWS een order RX Schedel & Oogkassen (ORM^O01) om een metaalsplinter uit te sluiten.`,
        en: `${staff.ophthalmologist} examines the eye, captures a clinical close-up using the secure Physician Companion App (DICOMweb STOW-RS to PACS), and signs a KWS order for RX Head & Orbits (ORM^O01) to rule out a metallic splinter.`,
      },
      continuityCallout: {
        categories: ['order'],
        text: {
          nl: `Het RIS wijst AccessionNumber ${clinical.rxAccession} toe aan de order en plaatst de patiënt op de DICOM Modality Worklist (MWL).`,
          en: `The RIS assigns AccessionNumber ${clinical.rxAccession} to the order and queues the patient onto the DICOM Modality Worklist (MWL).`,
        },
      },
      requiredTriggers: ['stow_rs', 'orm_rx'],
    },
    {
      id: 3,
      actId: 2,
      title: {
        nl: '🔧 Biotechniek Challenge #1: Defecte RX DICOM Configuratie',
        en: '🔧 Biomed Challenge #1: Broken RX Modality Network Config',
      },
      shortTitle: { nl: 'Challenge: RX Config', en: 'Challenge: RX Config' },
      locationLabel: {
        nl: 'UZ Leuven → Radiologie RX Zaal 2',
        en: 'UZ Leuven → Radiology RX Room 2',
      },
      patientNode: 'uzl_rx',
      isChallenge: true,
      narrative: {
        nl: `De patiënt komt aan in RX Zaal 2, maar de werklijst faalt! Vannacht werd de netwerkkaart van het RX-toestel vervangen en werden de DICOM-parameters gereset. Herstel als Thomas More Biotechnieker de 3 fouten en test via C-ECHO.`,
        en: `The patient arrives in RX Room 2, but the worklist fails! Overnight the RX console NIC was replaced and DICOM settings reset to factory defaults. Fix the 3 configuration faults and verify with DICOM C-ECHO.`,
      },
      requiredTriggers: ['cecho_mwl', 'cecho_pacs'],
    },
    {
      id: 4,
      actId: 2,
      title: {
        nl: 'RX Opname: Modality Worklist (C-FIND) & Archivering (C-STORE)',
        en: 'RX Scan Acquisition: Worklist (C-FIND) & Storage (C-STORE)',
      },
      shortTitle: { nl: 'RX Scan & C-STORE', en: 'RX Scan & C-STORE' },
      locationLabel: {
        nl: 'UZ Leuven → Radiologie RX Zaal 2',
        en: 'UZ Leuven → Radiology RX Room 2',
      },
      patientNode: 'uzl_rx',
      narrative: {
        nl: `Nu de DICOM-verbinding werkt, haalt de verpleegkundige via C-FIND de patiëntgegevens op uit de RIS MWL, neemt de RX Schedel/Orbita en stuurt de beelden via C-STORE naar het UZ Leuven PACS.`,
        en: `With DICOM restored, the radiographer queries the RIS Modality Worklist (C-FIND), acquires the Cranial/Orbit X-ray, and archives the DICOM images to PACS (C-STORE).`,
      },
      continuityCallout: {
        categories: ['order'],
        text: {
          nl: `AccessionNumber ${clinical.rxAccession} uit de ORM-order wordt via C-FIND automatisch in DICOM tag (0008,0050) gebrand — nul manuele typefouten.`,
          en: `AccessionNumber ${clinical.rxAccession} from the ORM order is pulled via C-FIND and burned straight into DICOM tag (0008,0050) — zero manual typing.`,
        },
      },
      requiredTriggers: ['cfind_mwl', 'cstore_rx'],
    },
    {
      id: 5,
      actId: 2,
      title: {
        nl: 'Verslaglegging (ORU^R01) & Publicatie op Vlaamse eHealth Hub',
        en: 'Radiology Reporting (ORU^R01) & Vlaamse eHealth Hub Publish',
      },
      shortTitle: { nl: 'Verslag & eHealth Hub', en: 'Report & eHealth Hub' },
      locationLabel: {
        nl: 'UZ Leuven → Verslagzaal (Patiënt keert naar huis)',
        en: 'UZ Leuven → Reading Room (Patient departs home)',
      },
      patientNode: 'home_living',
      narrative: {
        nl: `${staff.radiologist} ziet op de RX een klein radio-opaak metaalfragment in de rechter orbita en tekent het verslag. RIS stuurt ORU^R01 naar KWS én publiceert het verslag + KOS-manifest (XDS.b / XDS-I.b) naar de Vlaamse eHealth Hub (en zichtbaar in PACSonWEB voor de huisarts).`,
        en: `${staff.radiologist} spots a small radiopaque metallic fragment in the right orbit and signs the report. RIS sends ORU^R01 back to KWS and publishes both report and KOS imaging manifest (XDS.b / XDS-I.b) to the Vlaamse eHealth Hub (and GP PACSonWEB).`,
      },
      continuityCallout: {
        categories: ['alert'],
        text: {
          nl: `De exacte tekst in OBX-5 ("metaalfragment / contra-indicatie voor MRI") is nu geïndexeerd op de eHealth Hub onder INSZ ${patient.insz}.`,
          en: `The exact text in OBX-5 ("metallic fragment / MRI contraindicated") is now indexed on the eHealth Hub under INSZ ${patient.insz}.`,
        },
      },
      requiredTriggers: ['oru_rx', 'xds_rx'],
    },
    {
      id: 6,
      actId: 3,
      title: {
        nl: `Flauwvallen thuis & Spoedopname in ${hosp2}`,
        en: `Fainting at Home & ED Admission at ${hosp2}`,
      },
      shortTitle: { nl: `Spoed ${hosp2}`, en: `ED ${hosp2}` },
      locationLabel: {
        nl: `Thuis → Ambulance → ${hosp2} (Spoed)`,
        en: `Home → Ambulance → ${hosp2} (ED)`,
      },
      patientNode: 'h2_spoed',
      ambulanceFromNode: 'home_living',
      narrative: {
        nl: `Thuis krijgt ${patient.firstName} hartkloppingen, valt flauw en komt hard op de knie terecht. De ambulance brengt de verwarde patiënt naar ${hosp2} (lokaal PID ${patient.hosp2Pid}). Dankzij het eHealth Informed Consent uit Stap 1 vindt ${staff.edPhysician} via PIXm & XDS.b meteen het RX-verslag én beeld van UZ Leuven!`,
        en: `At home ${patient.firstName} develops palpitations, faints, and lands hard on their knee. An ambulance brings the disoriented patient to ${hosp2} (local PID ${patient.hosp2Pid}). Thanks to Step 1 eHealth Consent, ${staff.edPhysician} retrieves UZ Leuven's report & X-ray within seconds via PIXm, XDS.b, and WADO-RS!`,
      },
      continuityCallout: {
        categories: ['identity', 'order', 'alert'],
        text: {
          nl: `PIXm koppelt ${patient.hosp2Pid} aan ${patient.uzlPid} via INSZ ${patient.inszRaw}. ${hosp2} ziet meteen de metaalsplinter-waarschuwing en haalt de RX op via WADO-RS.`,
          en: `PIXm links ${patient.hosp2Pid} to ${patient.uzlPid} via INSZ ${patient.inszRaw}. ${hosp2} immediately reads the splinter alert and pulls the X-ray over WADO-RS.`,
        },
      },
      requiredTriggers: ['pix_match', 'xds_query', 'wado_rx'],
    },
    {
      id: 7,
      actId: 3,
      title: {
        nl: 'Spoeddiagnostiek: Labo (LIS), 12-Lead ECG & EchoPAC',
        en: 'ED Diagnostics: Lab (LIS), 12-Lead ECG & Cardiac Echo',
      },
      shortTitle: { nl: 'Labo, ECG & Echo', en: 'Lab, ECG & Echo' },
      locationLabel: {
        nl: `${hosp2} → Spoed Diagnostiek (Lab / ECG / Echo)`,
        en: `${hosp2} → ED Diagnostic Bay (Lab / ECG / Echo)`,
      },
      patientNode: 'h2_diag',
      narrative: {
        nl: `Met het vermoeden dat het metaalfragment via de bloedbaan naar het hart migreerde, vraagt ${staff.edPhysician} dringend labo-analyses (LIS), een 12-afleidingen ECG en een bedside echocardiografie (EchoPAC) aan.`,
        en: `Suspecting the metallic fragment migrated through the bloodstream to the heart, ${staff.edPhysician} orders urgent blood tests (LIS), a 12-lead ECG, and a bedside echocardiogram (EchoPAC).`,
      },
      continuityCallout: {
        categories: ['identity'],
        text: {
          nl: `LIS, ECG en EchoPAC koppelen elk resultaat aan dossier ${patient.hosp2Pid} / INSZ ${patient.inszRaw}: verhoogde Troponine-I (184 ng/L), PVC-ritmestoornis en een metaalreflectie in het rechterventrikel!`,
          en: `LIS, ECG, and EchoPAC all attach to ${patient.hosp2Pid} / INSZ ${patient.inszRaw}: elevated Troponin-I (184 ng/L), ventricular PVCs, and a bright metallic echo in the right ventricle!`,
        },
      },
      requiredTriggers: ['lab_orm_oru', 'ecg_store', 'echo_store'],
    },
    {
      id: 8,
      actId: 4,
      title: {
        nl: '🔧 Biotechniek Challenge #2: Digital OR Video Routing & PACS',
        en: '🔧 Biomed Challenge #2: Digital OR Video Routing & Archiving',
      },
      shortTitle: { nl: 'Challenge: Digital OR', en: 'Challenge: Digital OR' },
      locationLabel: {
        nl: `${hosp2} → Digital Operating Room (OR 4)`,
        en: `${hosp2} → Digital Operating Room (OR 4)`,
      },
      patientNode: 'h2_or',
      isChallenge: true,
      narrative: {
        nl: `${staff.cardiacSurgeon} verwijdert in de Digital OR endoscopisch de metaalsplinter uit het hart. De chirurgische videostream staat live op de schermen, maar archiveren naar PACS faalt! Los als Biotechnieker de codec- en AE Title-fout op.`,
        en: `${staff.cardiacSurgeon} performs emergency endoscopic removal of the splinter from the heart in Digital OR 4. The live camera feed works on the boom monitors, but archiving to PACS fails! Fix the Transfer Syntax codec & destination AE Title.`,
      },
      requiredTriggers: ['or_cstore'],
    },
    {
      id: 9,
      actId: 4,
      title: {
        nl: 'Verpleegafdeling (ADT^A02) & Ontslag (ADT^A03 + XDS.b)',
        en: 'Cardiology Ward (ADT^A02) & Discharge (ADT^A03 + XDS.b)',
      },
      shortTitle: { nl: 'Afdeling & Ontslag', en: 'Ward & Discharge' },
      locationLabel: {
        nl: `${hosp2} → Cardiologie Kamer 412 → Ontslag`,
        en: `${hosp2} → Cardiology Ward 412 → Discharged`,
      },
      patientNode: 'h2_ward',
      narrative: {
        nl: `De ingreep is geslaagd! De patiënt verhuist naar Cardiologie kamer 412 (ADT^A02), wordt 3 dagen gemonitord en keert naar huis (ADT^A03). De ontslagbrief (met vermelding van de pijnlijke knie na de val) en het chirurgisch video-manifest gaan naar de eHealth Hub.`,
        en: `Surgery succeeds! The patient transfers to Cardiology Ward 412 (ADT^A02), recovers for 3 days, and is discharged home (ADT^A03). The discharge summary (noting persistent knee pain from the fall) and surgical video KOS manifest are published to the eHealth Hub.`,
      },
      requiredTriggers: ['adt_a02', 'adt_a03', 'xds_discharge'],
    },
    {
      id: 10,
      actId: 5,
      title: {
        nl: 'Thuis: RX-beelden & OK-video bekijken in mynexuzhealth (DICOMweb)',
        en: 'At Home: Viewing RX & Surgery Video in mynexuzhealth (DICOMweb)',
      },
      shortTitle: { nl: 'mynexuzhealth Media', en: 'mynexuzhealth Media' },
      locationLabel: {
        nl: 'Thuis → Smartphone (mynexuzhealth)',
        en: 'Home → Smartphone (mynexuzhealth)',
      },
      patientNode: 'home_living',
      narrative: {
        nl: `Terug thuis opent ${patient.firstName} de mynexuzhealth-app. Zonder ziekenhuis-VPN of DIMSE-client streamt de app verslagen via FHIR MHD en medische beelden/OK-video rechtstreeks over HTTPS via DICOMweb (QIDO-RS + WADO-RS).`,
        en: `Recovering at home, ${patient.firstName} opens the mynexuzhealth app. Without any hospital VPN or DIMSE client, the app fetches reports via FHIR MHD and streams the UZ Leuven X-ray and Digital OR surgery video over HTTPS using DICOMweb (QIDO-RS + WADO-RS).`,
      },
      requiredTriggers: ['fhir_docref', 'qido_studies', 'wado_video'],
    },
    {
      id: 11,
      actId: 5,
      title: {
        nl: 'Afspraak MRI Knie boeken via mynexuzhealth (HL7 FHIR)',
        en: 'Booking Follow-Up Knee MRI via App (HL7 FHIR)',
      },
      shortTitle: { nl: 'FHIR Afspraak', en: 'FHIR Appointment' },
      locationLabel: {
        nl: 'Thuis → Smartphone (mynexuzhealth)',
        en: 'Home → Smartphone (mynexuzhealth)',
      },
      patientNode: 'patient_phone',
      narrative: {
        nl: `De knie blijft pijnlijk na de val. De huisarts schreef een MRI Rechterknie voor. ${patient.firstName} boekt zelf een afspraak in UZ Leuven via mynexuzhealth (POST /fhir/Appointment); Mirth Connect vertaalt dit intern naar HL7v2 ORM^O01.`,
        en: `The knee still hurts from fainting. The GP prescribed a Right Knee MRI. ${patient.firstName} books an appointment at UZ Leuven in mynexuzhealth (POST /fhir/Appointment); Mirth Connect translates the FHIR resource into an internal HL7v2 ORM^O01 order.`,
      },
      requiredTriggers: ['fhir_appt', 'mirth_orm_mri'],
    },
    {
      id: 12,
      actId: 6,
      title: {
        nl: 'Mobiele Aanmelding aan UZ Leuven (Rechtstreeks naar Route 214)',
        en: 'Mobile Self-Check-In (Bypassing Main Reception)',
      },
      shortTitle: { nl: 'Mobiele Check-In', en: 'Mobile Check-In' },
      locationLabel: {
        nl: 'UZ Leuven → Balie Radiologie (Route 214)',
        en: 'UZ Leuven → Radiology Reception (Route 214)',
      },
      patientNode: 'uzl_rad_desk',
      bypassFromNode: 'uzl_reg',
      narrative: {
        nl: `De volgende dag komt ${patient.firstName} aan in UZ Leuven. Geen wachtrij aan de hoofdingang: via "Ik ben aangekomen" in mynexuzhealth stuurt de app een FHIR Encounter (arrived) → ADT^A08 en wandelt de patiënt rechtstreeks door naar Radiologie Route 214.`,
        en: `The next day ${patient.firstName} arrives at UZ Leuven. No queue at Main Reception: tapping "Check In Now" in mynexuzhealth sends a FHIR Encounter (arrived) → ADT^A08, guiding the patient straight to Radiology Route 214.`,
      },
      requiredTriggers: ['fhir_encounter', 'adt_arrival'],
    },
    {
      id: 13,
      actId: 6,
      title: {
        nl: 'KRITIEKE SAFETY CATCH: MRI Geannuleerd → Gewijzigd naar CT Knie',
        en: 'CRITICAL SAFETY CATCH: MRI Cancelled → Changed to CT Knee',
      },
      shortTitle: { nl: 'MRI → CT Safety Catch', en: 'MRI → CT Safety Catch' },
      locationLabel: {
        nl: 'UZ Leuven → Balie Radiologie / RIS Safety Screen',
        en: 'UZ Leuven → Radiology Desk / RIS Safety Screen',
      },
      patientNode: 'uzl_rad_desk',
      narrative: {
        nl: `Net vóór het betreden van de 3-Tesla MRI-ruimte knippert een rood klinisch alarm op het RIS-scherm van ${staff.radiologist}: voorgeschiedenis van metaalsplinter! De radioloog annuleert de MRI (ORM CA) en bestelt meteen een veilige CT Knie (ORM NW).`,
        en: `Just before entering the 3-Tesla MRI magnet room, a flashing red Clinical Alert fires on ${staff.radiologist}'s RIS screen: history of metallic splinter! The radiologist cancels the MRI (ORM CA) and orders a safe CT Knee (ORM NW) instead.`,
      },
      continuityCallout: {
        categories: ['alert', 'order'],
        text: {
          nl: `De ORU-observatie uit Stap 5 + ontslagbrief uit Stap 9 voorkomen een ernstig 3T-MRI-incident en triggeren orderwissel ${clinical.mriOrderId} (CA) → ${clinical.ctOrderId} (NW).`,
          en: `The Step 5 ORU observation + Step 9 discharge summary prevent a dangerous 3T MRI incident and trigger order swap ${clinical.mriOrderId} (CA) → ${clinical.ctOrderId} (NW).`,
        },
      },
      requiredTriggers: ['orm_cancel_mri', 'orm_new_ct'],
    },
    {
      id: 14,
      actId: 6,
      title: {
        nl: '🔧 Biotechniek Challenge #3: CT Worklist Sync & Prior Prefetch',
        en: '🔧 Biomed Challenge #3: CT Worklist Sync & Prior Study Prefetch',
      },
      shortTitle: { nl: 'Challenge: CT & C-MOVE', en: 'Challenge: CT & C-MOVE' },
      locationLabel: {
        nl: 'UZ Leuven → CT Zaal 1',
        en: 'UZ Leuven → Radiology CT Room 1',
      },
      patientNode: 'uzl_ct',
      isChallenge: true,
      narrative: {
        nl: `De patiënt ligt klaar in CT Zaal 1. Zoek met de juiste Modality-filter (C-FIND) het nieuwe CT-order op, voer de CT-scan uit (C-STORE) en prefetch de vroegere RX-studie met C-MOVE naar werkstation UZL_RAD_WS01.`,
        en: `The patient enters CT Room 1. Query the MWL with the right Modality filter (C-FIND), acquire & archive the Knee CT (C-STORE), and prefetch the prior RX study via DICOM C-MOVE to diagnostic workstation UZL_RAD_WS01.`,
      },
      requiredTriggers: ['ct_cfind', 'ct_cstore', 'pacs_cmove'],
    },
    {
      id: 15,
      actId: 6,
      title: {
        nl: 'Eindverslag, Traceability Matrix & Protocol Overzicht',
        en: 'Final Report, End-to-End Traceability & Protocol Recap',
      },
      shortTitle: { nl: 'Eindverslag & Recap', en: 'Final Report & Recap' },
      locationLabel: {
        nl: 'Thuis — Volledige Journey Afgerond',
        en: 'Home — Complete Journey Finished',
      },
      patientNode: 'home_living',
      narrative: {
        nl: `De CT Knie toont enkel een lichte botkneuzing (geen fractuur). Het finale verslag (ORU^R01) verschijnt in KWS, op de eHealth Hub, bij de huisarts in PACSonWEB en als melding in mynexuzhealth.`,
        en: `The Knee CT shows only a minor bone bruise (no fracture). The final ORU^R01 report reaches KWS, the Vlaamse eHealth Hub, the GP in PACSonWEB, and pops up as a notification in mynexuzhealth.`,
      },
      continuityCallout: {
        categories: ['identity', 'order', 'alert'],
        text: {
          nl: `Alle 7 standaarden (HL7v2, DICOM DIMSE, DICOMweb, HL7 FHIR, IHE XDS.b/XDS-I.b, IHE PIXm, KMEHR) werkten samen om patiëntveiligheid én zorgcontinuïteit te garanderen.`,
          en: `All 7 healthcare standards (HL7v2, DICOM DIMSE, DICOMweb, HL7 FHIR, IHE XDS.b/XDS-I.b, IHE PIXm, KMEHR) worked together to ensure safety and continuity of care.`,
        },
      },
      requiredTriggers: ['oru_ct_final'],
    },
  ];
}
