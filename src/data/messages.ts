import { GlobalState, WireMessage } from '../types/journey';

export function buildMessagesForStep(stepId: number, state: GlobalState): WireMessage[] {
  const { patient, staff, clinical } = state;
  const fullName = `${patient.firstName} ${patient.lastName}`;
  const hl7Name = `${patient.lastName.toUpperCase()}^${patient.firstName.toUpperCase()}`;
  const hosp2 = clinical.hospital2Name;
  const hosp2Code = hosp2.replace(/[^A-Z0-9]/gi, '').slice(0, 8).toUpperCase() || 'HOSP2';

  switch (stepId) {
    case 1:
      return [
        {
          id: 'step1-sumehr',
          stepId: 1,
          triggerKey: 'sumehr',
          protocol: 'xds',
          format: 'xml',
          typeLabel: 'IHE ITI-18 / ITI-43 (KMEHR SumEHR)',
          fromNode: 'ehealth_platform',
          toNode: 'uzl_kws',
          fromLabel: 'Vitalink / eHealth Hub',
          toLabel: 'KWS (UZ Leuven)',
          timestamp: '2026-12-16 09:14:12',
          summary: {
            nl: 'Opvragen GP SumEHR (medisch dossier huisarts) via INSZ',
            en: 'Query & retrieve GP SumEHR XML summary via national INSZ',
          },
          continuityTags: ['identity'],
          rawPayload: `<!-- IHE XDS.b ITI-43 RetrieveDocumentSetResponse | KMEHR 1.38 SumEHR -->
<kmehrmessage xmlns="http://www.ehealth.fgov.be/standards/kmehr/schema/v1">
  <header>
    <standard><cd S="CD-STANDARD">20161201</cd></standard>
    <id S="ID-KMEHR">UZL-SUMEHR-2026-8812</id>
    <date>2026-12-16</date>
  </header>
  <folder>
    <patient>
      <id S="ID-PATIENT">${patient.inszRaw}</id>
      <firstname>${patient.firstName}</firstname>
      <familyname>${patient.lastName}</familyname>
      <birthdate><date>${patient.dob}</date></birthdate>
    </patient>
    <transaction>
      <cd S="CD-TRANSACTION">sumehr</cd>
      <author>
        <hcparty>
          <cd S="CD-HCPARTY">persphysician</cd>
          <name>${patient.gpName}</name>
        </hcparty>
      </author>
      <item>
        <cd S="CD-ITEM">allergy</cd>
        <content><text L="nl">Geen gekende medicatie-allergie</text></content>
      </item>
    </transaction>
  </folder>
</kmehrmessage>`,
          annotations: [
            {
              id: 's1-kmehr-insz',
              token: patient.inszRaw,
              fieldCode: 'KMEHR ID-PATIENT',
              label: 'Belgian INSZ / Rijksregisternummer',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Uniek 11-cijferig Belgisch identificatienummer (ingelezen via eID-chip) dat patiëntdata landelijk koppelt.',
                en: 'Unique 11-digit Belgian national identifier (read from the eID chip) linking records nationwide.',
              },
              provenance: {
                nl: 'Ingelezen uit Belgische eID-kaart aan Inschrijvingen (Stap 1)',
                en: 'Read from Belgian eID chip at Registration Desk (Step 1)',
              },
            },
            {
              id: 's1-kmehr-gp',
              token: patient.gpName,
              fieldCode: 'KMEHR hcparty/name',
              label: 'Huisarts (GP) & RIZIV',
              value: patient.gpName,
              description: {
                nl: 'Vaste huisarts met GMD (Globaal Medisch Dossier) die het SumEHR naar Vitalink publiceerde.',
                en: 'Registered General Practitioner (GMD holder) who published the SumEHR to Vitalink.',
              },
              provenance: {
                nl: 'Opgehaald uit Vitalink / Vlaamse eHealth-kluis',
                en: 'Fetched from Vitalink / Belgian eHealth Vault',
              },
            },
          ],
        },
        {
          id: 'step1-consent',
          stepId: 1,
          triggerKey: 'consent',
          protocol: 'xds',
          format: 'xml',
          typeLabel: 'eHealth IC + Therapeutische Relatie',
          fromNode: 'uzl_kws',
          toNode: 'ehealth_platform',
          fromLabel: 'KWS (UZ Leuven)',
          toLabel: 'Belgian eHealth Platform',
          timestamp: '2026-12-16 09:14:40',
          summary: {
            nl: 'Registratie Geïnformeerde Toestemming (IC) & Therapeutische Relatie',
            en: 'Register eHealth Informed Consent (IC) & Therapeutic Relationship',
          },
          continuityTags: ['identity'],
          rawPayload: `<RegisterTherapeuticLinkRequest xmlns="urn:be:fgov:ehealth:therlink:v2">
  <PatientIdentifier>
    <INSZ>${patient.inszRaw}</INSZ>
    <eIDCardVerified>true</eIDCardVerified>
  </PatientIdentifier>
  <InformedConsent>
    <Status>ACTIVE</Status>
    <Scope>BELGIAN_EHEALTH_HUB_EXCHANGE</Scope>
  </InformedConsent>
  <TherapeuticLink>
    <Organization>UZ LEUVEN (RIZIV 7-10322-00-000)</Organization>
    <Physician>${staff.ophthalmologist}</Physician>
    <ValidFrom>2026-12-16T09:14:40+01:00</ValidFrom>
  </TherapeuticLink>
</RegisterTherapeuticLinkRequest>`,
          annotations: [
            {
              id: 's1-ic-insz',
              token: patient.inszRaw,
              fieldCode: 'INSZ',
              label: 'Patient INSZ',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Patiënt-identiteit gekoppeld aan de eHealth-toestemming.',
                en: 'Patient identity bound to the eHealth Informed Consent record.',
              },
              provenance: {
                nl: 'eID-kaart authenticatie (Stap 1)',
                en: 'eID card authentication (Step 1)',
              },
            },
            {
              id: 's1-ic-status',
              token: 'ACTIVE',
              fieldCode: 'InformedConsent/Status',
              label: 'eHealth Informed Consent',
              value: 'ACTIVE',
              description: {
                nl: 'Belgische opt-in toestemming zodat andere ziekenhuizen (zoals spoed later!) medische documenten mogen opvragen.',
                en: 'Belgian opt-in consent allowing other hospitals (like the ED later!) to query clinical documents.',
              },
              provenance: {
                nl: 'Ondertekend door patiënt aan balie Inschrijvingen (Stap 1)',
                en: 'Signed by patient at Registration Desk (Step 1)',
              },
            },
          ],
        },
        {
          id: 'step1-adt-a04',
          stepId: 1,
          triggerKey: 'adt_a04',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ADT^A04 (Register Patient)',
          fromNode: 'uzl_kws',
          toNode: 'uzl_ris',
          fromLabel: 'KWS (HIS)',
          toLabel: 'RIS & PACS & LIS',
          timestamp: '2026-12-16 09:15:00',
          summary: {
            nl: 'Verspreiding patiëntregistratie & bezoekreden naar interne deelsystemen',
            en: 'Broadcast patient registration & reason for visit to internal subsystems',
          },
          continuityTags: ['identity', 'alert'],
          rawPayload: `MSH|^~\\&|KWS|UZLEUVEN|RIS|UZLEUVEN|20261216091500||ADT^A04|MSG00001|P|2.5
EVN|A04|20261216091500
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
PV1|1|O|OPHTH^CONSULT01^UZL||||12345^${staff.ophthalmologist}|||||||||||V2026001
PV2|||^^^${clinical.reasonForVisit}`,
          annotations: [
            {
              id: 's1-pid3',
              token: `${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL`,
              fieldCode: 'PID-3',
              label: 'Patient Identifier List',
              value: `${patient.uzlPid} + ${patient.inszRaw}`,
              continuity: 'identity',
              description: {
                nl: 'Koppelt intern UZ Leuven patiëntnummer (PI) met het Belgisch INSZ (NNBEL) via tilde (~) herhaling.',
                en: 'Binds local UZ Leuven PID (PI) with the national Belgian INSZ (NNBEL) using tilde (~) repetition.',
              },
              provenance: {
                nl: 'Gegenereerd door KWS bij inschrijving (Stap 1)',
                en: 'Generated by KWS at registration (Step 1)',
              },
            },
            {
              id: 's1-pid5',
              token: hl7Name,
              fieldCode: 'PID-5',
              label: 'Patient Name',
              value: hl7Name,
              continuity: 'identity',
              description: {
                nl: 'Familienaam^Voornaam in HL7v2 componentnotatie.',
                en: 'FamilyName^GivenName in HL7v2 caret component notation.',
              },
              provenance: {
                nl: 'Belgische eID-chip (Stap 1)',
                en: 'Belgian eID chip (Step 1)',
              },
            },
            {
              id: 's1-pv2',
              token: clinical.reasonForVisit,
              fieldCode: 'PV2-3',
              label: 'Admit Reason',
              value: clinical.reasonForVisit,
              continuity: 'alert',
              description: {
                nl: 'Initiële aanmeldingsklacht die het vermoeden van een metaalsplinter vastlegt.',
                en: 'Initial clinical complaint recording suspicion of a metallic foreign body.',
              },
              provenance: {
                nl: 'Ingevuld aan Inschrijvingen (Stap 1)',
                en: 'Entered at Registration Desk (Step 1)',
              },
            },
          ],
        },
      ];

    case 2:
      return [
        {
          id: 'step2-stow',
          stepId: 2,
          triggerKey: 'stow_rs',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'DICOMweb STOW-RS (XC Photo)',
          fromNode: 'uzl_ophth',
          toNode: 'uzl_pacs',
          fromLabel: 'Companion App',
          toLabel: 'PACS (DICOMweb)',
          timestamp: '2026-12-16 09:28:14',
          summary: {
            nl: 'Upload klinische oogfoto (JPEG verpakt als DICOM VL Photographic) via HTTPS',
            en: 'Upload clinical eye photo (JPEG wrapped as DICOM VL Photographic) over HTTPS',
          },
          continuityTags: ['identity'],
          rawPayload: `POST /dicom-web/studies HTTP/1.1
Host: pacs.uzleuven.be
Content-Type: multipart/related; type="application/dicom"; boundary=DICOM_PART

--DICOM_PART
Content-Type: application/dicom
{
  "00100010": { "vr": "PN", "Value": [{ "Alphabetic": "${hl7Name}" }] },
  "00100020": { "vr": "LO", "Value": ["${patient.uzlPid}"] },
  "00080060": { "vr": "CS", "Value": ["XC"] },
  "00081030": { "vr": "LO", "Value": ["Eye Photo Consult - ${staff.ophthalmologist}"] },
  "00080016": { "vr": "UI", "Value": ["1.2.840.10008.5.1.4.1.1.77.1.4"] },
  "7FE00010": { "vr": "OB", "BulkDataURI": "cid:eye_photo_01.jpg" }
}`,
          annotations: [
            {
              id: 's2-stow-pid',
              token: patient.uzlPid,
              fieldCode: '(0010,0020) PatientID',
              label: 'UZ Leuven Patient ID',
              value: patient.uzlPid,
              continuity: 'identity',
              description: {
                nl: 'Verbindt de smartphone-foto met hetzelfde KWS/PACS patiëntdossier.',
                en: 'Links the mobile clinical photo to the exact same KWS/PACS patient record.',
              },
              provenance: {
                nl: 'Uit ADT^A04 (Stap 1)',
                en: 'From ADT^A04 (Step 1)',
              },
            },
            {
              id: 's2-stow-mod',
              token: '"XC"',
              fieldCode: '(0008,0060) Modality',
              label: 'External-camera Photography (XC)',
              value: 'XC',
              description: {
                nl: 'Officiële DICOM-modaliteitscode voor zichtbaar-licht foto’s (smartphone/dermatoscopie/oogheelkunde).',
                en: 'Official DICOM modality code for visible-light external camera photography.',
              },
              provenance: {
                nl: 'Physician Companion App (Stap 2)',
                en: 'Physician Companion App (Step 2)',
              },
            },
          ],
        },
        {
          id: 'step2-orm',
          stepId: 2,
          triggerKey: 'orm_rx',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORM^O01 (New RX Order)',
          fromNode: 'uzl_kws',
          toNode: 'uzl_ris',
          fromLabel: 'KWS (HIS)',
          toLabel: 'RIS / MWL',
          timestamp: '2026-12-16 09:32:00',
          summary: {
            nl: 'Nieuwe aanvraag RX Schedel en Oogkassen naar Radiologie Informatie Systeem',
            en: 'New RX Head & Orbits order sent from KWS to Radiology Information System',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `MSH|^~\\&|KWS|UZLEUVEN|RIS|UZLEUVEN|20261216093200||ORM^O01|MSG00002|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
ORC|NW|ORD-UZL-1001|||SC||||20261216093200|||12345^${staff.ophthalmologist}
OBR|1|ORD-UZL-1001|${clinical.rxAccession}|RX_ORBIT^RX Schedel en Oogkassen^UZL|||||||||${clinical.reasonForVisit}`,
          annotations: [
            {
              id: 's2-orm-acc',
              token: clinical.rxAccession,
              fieldCode: 'OBR-3',
              label: 'Filler Order / AccessionNumber',
              value: clinical.rxAccession,
              continuity: 'order',
              description: {
                nl: 'Uniek aanvraagnummer dat de schakel vormt tussen HL7-order, Modality Worklist en het DICOM-beeld.',
                en: 'Unique AccessionNumber bridging the HL7 order, Modality Worklist, and resulting DICOM image.',
              },
              provenance: {
                nl: 'Toegewezen door RIS bij orderverwerking (Stap 2)',
                en: 'Assigned by RIS upon order intake (Step 2)',
              },
            },
            {
              id: 's2-orm-reason',
              token: clinical.reasonForVisit,
              fieldCode: 'OBR-13',
              label: 'Relevant Clinical Info',
              value: clinical.reasonForVisit,
              continuity: 'alert',
              description: {
                nl: 'Klinische vraagstelling voor de radioloog/verpleegkundige.',
                en: 'Clinical indication passed directly to radiology.',
              },
              provenance: {
                nl: 'Overgenomen uit KWS consultatie (Stap 1-2)',
                en: 'Carried forward from KWS consultation (Step 1-2)',
              },
            },
          ],
        },
      ];

    case 3:
      return [
        {
          id: 'step3-cecho-mwl',
          stepId: 3,
          triggerKey: 'cecho_mwl',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-ECHO (MWL Check)',
          fromNode: 'uzl_rx',
          toNode: 'uzl_ris',
          fromLabel: 'UZL_RX_RM02',
          toLabel: 'UZL_RIS_MWL (10.42.10.20:104)',
          timestamp: '2026-12-16 09:44:10',
          summary: {
            nl: 'DICOM Association & C-ECHO verificatie naar RIS Modality Worklist',
            en: 'DICOM Association & C-ECHO verification to RIS Modality Worklist',
          },
          continuityTags: [],
          rawPayload: `== DICOM DIMSE-C C-ECHO-RQ / C-ECHO-RSP ==
Calling-AE-Title : UZL_RX_RM02
Called-AE-Title  : UZL_RIS_MWL
Remote-Endpoint  : 10.42.10.20:104
Abstract-Syntax  : 1.2.840.10008.1.1 (Verification SOP Class)
Message-ID       : 101
Status           : 0x0000 (Success — Association Accepted)`,
          annotations: [
            {
              id: 's3-mwl-called',
              token: 'UZL_RIS_MWL',
              fieldCode: 'Called AE Title',
              label: 'RIS MWL AE Title',
              value: 'UZL_RIS_MWL',
              description: {
                nl: 'Application Entity Title waaraan de RIS Worklist-server zich identificeert.',
                en: 'Application Entity Title identifying the RIS Worklist SCP.',
              },
              provenance: {
                nl: 'Hersteld in Biotechniek Challenge #1 (Stap 3)',
                en: 'Configured in Biomed Challenge #1 (Step 3)',
              },
            },
            {
              id: 's3-mwl-ip',
              token: '10.42.10.20:104',
              fieldCode: 'IP : Port',
              label: 'DICOM TCP Port 104',
              value: '10.42.10.20:104',
              description: {
                nl: 'Poort 104 is de officiële IANA-poort voor DICOM communicatie (was foutief ingesteld op 105).',
                en: 'Port 104 is the standard IANA DICOM port (was misconfigured as 105).',
              },
              provenance: {
                nl: 'Gecorrigeerd door Biotechnieker (Stap 3)',
                en: 'Fixed by Biomed student (Step 3)',
              },
            },
          ],
        },
        {
          id: 'step3-cecho-pacs',
          stepId: 3,
          triggerKey: 'cecho_pacs',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-ECHO (PACS Check)',
          fromNode: 'uzl_rx',
          toNode: 'uzl_pacs',
          fromLabel: 'UZL_RX_RM02',
          toLabel: 'UZL_PACS_SCP (10.42.10.50:11112)',
          timestamp: '2026-12-16 09:44:22',
          summary: {
            nl: 'DICOM Association & C-ECHO verificatie naar PACS Archief',
            en: 'DICOM Association & C-ECHO verification to PACS Archive',
          },
          continuityTags: [],
          rawPayload: `== DICOM DIMSE-C C-ECHO-RQ / C-ECHO-RSP ==
Calling-AE-Title : UZL_RX_RM02
Called-AE-Title  : UZL_PACS_SCP
Remote-Endpoint  : 10.42.10.50:11112
Abstract-Syntax  : 1.2.840.10008.1.1 (Verification SOP Class)
Message-ID       : 102
Status           : 0x0000 (Success — PACS Ready for C-STORE)`,
          annotations: [
            {
              id: 's3-pacs-ae',
              token: 'UZL_PACS_SCP',
              fieldCode: 'Called AE Title',
              label: 'PACS SCP AE Title',
              value: 'UZL_PACS_SCP',
              description: {
                nl: 'Exacte hoofdlettergevoelige AE Title (typo UZL_PACS_SC werd geweigerd door PACS).',
                en: 'Case-sensitive AE Title (typo UZL_PACS_SC triggered A-ASSOCIATE-RJ).',
              },
              provenance: {
                nl: 'Gecorrigeerd in Biotechniek Challenge #1 (Stap 3)',
                en: 'Corrected in Biomed Challenge #1 (Step 3)',
              },
            },
          ],
        },
      ];

    case 4:
      return [
        {
          id: 'step4-cfind',
          stepId: 4,
          triggerKey: 'cfind_mwl',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-FIND (Modality Worklist)',
          fromNode: 'uzl_rx',
          toNode: 'uzl_ris',
          fromLabel: 'UZL_RX_RM02',
          toLabel: 'UZL_RIS_MWL',
          timestamp: '2026-12-16 09:47:05',
          summary: {
            nl: 'Opvragen geplande patiënt & AccessionNumber via Modality Worklist',
            en: 'Query scheduled patient & AccessionNumber from Modality Worklist',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `== DICOM C-FIND-RQ / C-FIND-RSP (Modality Worklist) ==
SOP-Class-UID    : 1.2.840.10008.5.1.4.31 (Modality Worklist Find)
(0008,0060) [CS] Modality            = DX
(0040,0002) [DA] ScheduledStepDate   = 20261216
-- Returned Match #1 --
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.uzlPid}
(0008,0050) [SH] AccessionNumber     = ${clinical.rxAccession}
(0020,000D) [UI] StudyInstanceUID    = ${clinical.rxStudyUid}
(0040,0007) [LO] ScheduledStepDesc   = RX_ORBIT^RX Schedel en Oogkassen`,
          annotations: [
            {
              id: 's4-cfind-acc',
              token: clinical.rxAccession,
              fieldCode: '(0008,0050)',
              label: 'AccessionNumber',
              value: clinical.rxAccession,
              continuity: 'order',
              description: {
                nl: 'Automatisch uit de RIS werklijst gelezen zodat het RX-toestel geen foutief dossiernummer kan intikken.',
                en: 'Pulled straight from RIS Worklist so the technologist never types identifiers manually.',
              },
              provenance: {
                nl: 'Afkomstig uit ORM^O01 OBR-3 (Stap 2)',
                en: 'Originating from ORM^O01 OBR-3 (Step 2)',
              },
            },
            {
              id: 's4-cfind-pid',
              token: patient.uzlPid,
              fieldCode: '(0010,0020)',
              label: 'PatientID',
              value: patient.uzlPid,
              continuity: 'identity',
              description: {
                nl: 'Lokaal patiënt-ID gekoppeld aan de werklistrij.',
                en: 'Local hospital PatientID attached to the scheduled procedure step.',
              },
              provenance: {
                nl: 'Uit ADT^A04 PID-3 (Stap 1)',
                en: 'From ADT^A04 PID-3 (Step 1)',
              },
            },
          ],
        },
        {
          id: 'step4-cstore',
          stepId: 4,
          triggerKey: 'cstore_rx',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-STORE (Digital X-Ray)',
          fromNode: 'uzl_rx',
          toNode: 'uzl_pacs',
          fromLabel: 'UZL_RX_RM02',
          toLabel: 'UZL_PACS_SCP',
          timestamp: '2026-12-16 09:53:41',
          summary: {
            nl: 'Verzenden RX Schedel & Orbita DICOM-objecten naar PACS',
            en: 'Archive Cranial & Orbit Digital X-Ray DICOM objects to PACS',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `== DICOM C-STORE-RQ (Digital X-Ray Image Storage) ==
SOP-Class-UID    : 1.2.840.10008.5.1.4.1.1.1.1 (Digital X-Ray For Presentation)
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.uzlPid}
(0008,0050) [SH] AccessionNumber     = ${clinical.rxAccession}
(0020,000D) [UI] StudyInstanceUID    = ${clinical.rxStudyUid}
(0008,0060) [CS] Modality            = DX
(0008,1030) [LO] StudyDescription    = RX Schedel en Oogkassen
(0018,0060) [DS] KVP                 = 75
(7FE0,0010) [OW] PixelData           = [2440x2960 12-bit Monochrome2 Binary]
Status           : 0x0000 (C-STORE-RSP Success - 2/2 Instances Stored)`,
          annotations: [
            {
              id: 's4-store-uid',
              token: clinical.rxStudyUid,
              fieldCode: '(0020,000D)',
              label: 'StudyInstanceUID',
              value: clinical.rxStudyUid,
              continuity: 'order',
              description: {
                nl: 'Wereldwijd unieke DICOM UID voor deze RX-studie; via deze UID vraagt Ziekenhuis 2 en mynexuzhealth later dit beeld op.',
                en: 'Globally unique DICOM UID for this RX study; later used by Hospital 2 and mynexuzhealth to retrieve it.',
              },
              provenance: {
                nl: 'Gegenereerd voor het onderzoek (Stap 4)',
                en: 'Assigned to the acquired study (Step 4)',
              },
            },
            {
              id: 's4-store-acc',
              token: clinical.rxAccession,
              fieldCode: '(0008,0050)',
              label: 'AccessionNumber',
              value: clinical.rxAccession,
              continuity: 'order',
              description: {
                nl: 'Ingebakken in elke DICOM slice/opname voor 100% ordermatching in PACS.',
                en: 'Embedded in every DICOM instance for 100% order matching in PACS.',
              },
              provenance: {
                nl: 'Overgenomen via C-FIND uit ORM^O01 (Stap 2 → 4)',
                en: 'Propagated via C-FIND from ORM^O01 (Step 2 → 4)',
              },
            },
          ],
        },
      ];

    case 5:
      return [
        {
          id: 'step5-oru',
          stepId: 5,
          triggerKey: 'oru_rx',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORU^R01 (Radiology Report)',
          fromNode: 'uzl_ris',
          toNode: 'uzl_kws',
          fromLabel: 'RIS (UZ Leuven)',
          toLabel: 'KWS (HIS)',
          timestamp: '2026-12-16 10:15:00',
          summary: {
            nl: 'Definitief radiologieverslag met metaalsplinter-waarschuwing naar KWS',
            en: 'Final signed radiology report flagging metallic splinter back to KWS',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `MSH|^~\\&|RIS|UZLEUVEN|KWS|UZLEUVEN|20261216101500||ORU^R01|MSG00003|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
OBR|1|ORD-UZL-1001|${clinical.rxAccession}|RX_ORBIT^RX Schedel en Oogkassen^UZL|||20261216095500||||||||||12345^${staff.radiologist}||||F
OBX|1|TX|IMP^Impression^LN||Klein radio-opaak metaalfragment (metaalsplinter) zichtbaar thv rechter orbita / vasculaire zone. Risico op migratie. Contra-indicatie voor MRI!||||||F`,
          annotations: [
            {
              id: 's5-oru-obx5',
              token:
                'Klein radio-opaak metaalfragment (metaalsplinter) zichtbaar thv rechter orbita / vasculaire zone. Risico op migratie. Contra-indicatie voor MRI!',
              fieldCode: 'OBX-5',
              label: 'Observation Value (Clinical Alert)',
              value: 'Metaalsplinter / Contra-indicatie MRI',
              continuity: 'alert',
              description: {
                nl: 'Cruciale radiologische bevinding die later in Spoed én bij de MRI-boeking als veiligheidswaarschuwing terugkomt.',
                en: 'Critical radiological observation that later triggers the ED insight and blocks the unsafe MRI.',
              },
              provenance: {
                nl: `Gedikteerd door ${staff.radiologist} (Stap 5)`,
                en: `Signed by ${staff.radiologist} (Step 5)`,
              },
            },
            {
              id: 's5-oru-acc',
              token: clinical.rxAccession,
              fieldCode: 'OBR-3',
              label: 'AccessionNumber',
              value: clinical.rxAccession,
              continuity: 'order',
              description: {
                nl: 'Koppelt het tekstverslag terug aan exact dezelfde order & DICOM-beelden.',
                en: 'Links the diagnostic report back to the exact order and DICOM images.',
              },
              provenance: {
                nl: 'Uit ORM^O01 (Stap 2)',
                en: 'From ORM^O01 (Step 2)',
              },
            },
          ],
        },
        {
          id: 'step5-xds',
          stepId: 5,
          triggerKey: 'xds_rx',
          protocol: 'xds',
          format: 'xml',
          typeLabel: 'IHE XDS.b / XDS-I.b (ITI-41)',
          fromNode: 'uzl_kws',
          toNode: 'ehealth_hub',
          fromLabel: 'UZ Leuven XDS Source',
          toLabel: 'Vlaamse eHealth Hub',
          timestamp: '2026-12-16 10:15:18',
          summary: {
            nl: 'Publicatie verslag + KOS beeldmanifest naar Vlaamse eHealth Hub (en PACSonWEB)',
            en: 'Publish report + KOS imaging manifest to Vlaamse eHealth Hub',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `<ProvideAndRegisterDocumentSetRequest xmlns="urn:ihe:iti:xds-b:2007">
  <SubmitObjectsRequest>
    <RegistryObjectList>
      <ExtrinsicObject id="DOC_RX_REPORT" mimeType="application/pdf">
        <Slot name="patientId"><Value>${patient.inszRaw}^^^&amp;2.16.840.1.113883.3.6777.5&amp;ISO</Value></Slot>
        <Slot name="clinicalWarning"><Value>METAALSPLINTER - GEEN MRI</Value></Slot>
        <Name><LocalizedString value="RX Schedel &amp; Oogkassen - ${staff.radiologist}"/></Name>
      </ExtrinsicObject>
      <ExtrinsicObject id="KOS_RX_MANIFEST" mimeType="application/dicom-kos">
        <Slot name="StudyInstanceUID"><Value>${clinical.rxStudyUid}</Value></Slot>
        <Slot name="AccessionNumber"><Value>${clinical.rxAccession}</Value></Slot>
        <Slot name="WADO-RS-Endpoint"><Value>https://hub.uzleuven.be/wado-rs/studies/${clinical.rxStudyUid}</Value></Slot>
      </ExtrinsicObject>
    </RegistryObjectList>
  </SubmitObjectsRequest>
</ProvideAndRegisterDocumentSetRequest>`,
          annotations: [
            {
              id: 's5-xds-insz',
              token: patient.inszRaw,
              fieldCode: 'XDS patientId',
              label: 'Belgian INSZ Index Key',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'De Vlaamse eHealth Hub indexeert alle documenten op het nationale INSZ, onafhankelijk van ziekenhuis-PID.',
                en: 'The Vlaamse eHealth Hub indexes documents by national INSZ regardless of local hospital PIDs.',
              },
              provenance: {
                nl: 'Uit PID-3 (Stap 1)',
                en: 'From PID-3 (Step 1)',
              },
            },
            {
              id: 's5-xds-uid',
              token: clinical.rxStudyUid,
              fieldCode: 'KOS StudyInstanceUID',
              label: 'RX StudyInstanceUID',
              value: clinical.rxStudyUid,
              continuity: 'order',
              description: {
                nl: 'De Key Object Selection (XDS-I.b) bevat géén zware pixels maar een pointer naar UZ Leuven PACS.',
                en: 'The Key Object Selection (XDS-I.b) stores a lightweight pointer rather than heavy pixel blobs.',
              },
              provenance: {
                nl: 'Uit DICOM C-STORE (Stap 4)',
                en: 'From DICOM C-STORE (Step 4)',
              },
            },
          ],
        },
      ];

    case 6:
      return [
        {
          id: 'step6-pix',
          stepId: 6,
          triggerKey: 'pix_match',
          protocol: 'xds',
          format: 'http-json',
          typeLabel: 'IHE PIXm / ITI-45 (Cross-Ref)',
          fromNode: 'h2_emr',
          toNode: 'ehealth_hub',
          fromLabel: `${hosp2} EMR`,
          toLabel: 'eHealth Hub PIXm',
          timestamp: '2026-12-16 12:08:11',
          summary: {
            nl: `Koppeling lokaal dossier ${patient.hosp2Pid} met ${patient.uzlPid} via INSZ`,
            en: `Cross-reference local ${patient.hosp2Pid} to ${patient.uzlPid} via INSZ`,
          },
          continuityTags: ['identity'],
          rawPayload: `GET /pixm/Patient/$ihe-pix?sourceIdentifier=urn:be:insz|${patient.inszRaw} HTTP/1.1
Host: ehealthhub.vlaanderen.be

HTTP/1.1 200 OK
{
  "resourceType": "Parameters",
  "parameter": [
    { "name": "targetIdentifier", "valueIdentifier": { "system": "urn:be:insz", "value": "${patient.inszRaw}" } },
    { "name": "targetIdentifier", "valueIdentifier": { "system": "urn:uzleuven:pid", "value": "${patient.uzlPid}" } },
    { "name": "targetIdentifier", "valueIdentifier", "value": "${patient.hosp2Pid}", "system": "urn:${hosp2Code.toLowerCase()}:pid" }
  ]
}`,
          annotations: [
            {
              id: 's6-pix-insz',
              token: patient.inszRaw,
              fieldCode: 'PIXm sourceIdentifier',
              label: 'National INSZ Bridge',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Hoewel elk ziekenhuis een ander lokaal ID gebruikt, herkent PIXm dezelfde persoon via het INSZ.',
                en: 'Even though each hospital assigns a different local PID, PIXm matches the same patient via INSZ.',
              },
              provenance: {
                nl: 'eID / ambulance-intake (Stap 1 → Stap 6)',
                en: 'eID / ED admission (Step 1 → Step 6)',
              },
            },
            {
              id: 's6-pix-h2',
              token: patient.hosp2Pid,
              fieldCode: 'Local Hospital 2 PID',
              label: `${hosp2} Patient ID`,
              value: patient.hosp2Pid,
              continuity: 'identity',
              description: {
                nl: `Nieuw lokaal patiëntnummer in ${hosp2}, volledig verschillend van ${patient.uzlPid}.`,
                en: `Local patient ID at ${hosp2}, completely distinct from ${patient.uzlPid}.`,
              },
              provenance: {
                nl: `Geregistreerd bij Spoedopname ${hosp2} (Stap 6)`,
                en: `Assigned at ${hosp2} ED arrival (Step 6)`,
              },
            },
          ],
        },
        {
          id: 'step6-xds-query',
          stepId: 6,
          triggerKey: 'xds_query',
          protocol: 'xds',
          format: 'xml',
          typeLabel: 'IHE XDS.b Query (ITI-18)',
          fromNode: 'h2_emr',
          toNode: 'ehealth_hub',
          fromLabel: `${hosp2} EMR`,
          toLabel: 'Vlaamse eHealth Hub',
          timestamp: '2026-12-16 12:08:19',
          summary: {
            nl: 'Opvragen extern radiologieverslag & KOS-manifest (eHealth IC = ACTIVE)',
            en: 'Query external radiology report & KOS manifest (eHealth IC = ACTIVE)',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `<AdhocQueryRequest xmlns="urn:oasis:names:tc:ebxml-regrep:xsd:query:3.0">
  <AdhocQuery id="urn:uuid:14d4debf-8f97-4251-9a74-a90016b0af0d">
    <Slot name="$XDSDocumentEntryPatientId"><ValueList><Value>'${patient.inszRaw}^^^&amp;2.16.840.1.113883.3.6777.5&amp;ISO'</Value></ValueList></Slot>
    <Slot name="$XDSDocumentEntryStatus"><ValueList><Value>('urn:oasis:names:tc:ebxml-regrep:StatusType:Approved')</Value></ValueList></Slot>
  </AdhocQuery>
</AdhocQueryRequest>
<!-- RESULT: 2 Objects Found | eHealth IC = ACTIVE | Warning: METAALSPLINTER (UZ Leuven 10:15) -->`,
          annotations: [
            {
              id: 's6-xds-alert',
              token: 'METAALSPLINTER',
              fieldCode: 'Clinical Alert Hit',
              label: 'UZ Leuven Warning Found',
              value: 'METAALSPLINTER',
              continuity: 'alert',
              description: {
                nl: `De spoedarts ziet binnen 2 seconden dat ${fullName} 2 uur geleden in UZ Leuven was voor een metaalsplinter.`,
                en: `Within 2 seconds the ED physician sees ${fullName} visited UZ Leuven 2 hours ago for a metallic splinter.`,
              },
              provenance: {
                nl: 'Gepubliceerd door UZ Leuven (Stap 5)',
                en: 'Published by UZ Leuven (Step 5)',
              },
            },
          ],
        },
        {
          id: 'step6-wado',
          stepId: 6,
          triggerKey: 'wado_rx',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'IHE XDS-I.b / DICOMweb WADO-RS',
          fromNode: 'uzl_pacs',
          toNode: 'h2_emr',
          fromLabel: 'UZ Leuven WADO-RS Gateway',
          toLabel: `${hosp2} ED Viewer`,
          timestamp: '2026-12-16 12:08:25',
          summary: {
            nl: 'Rechtstreeks ophalen van UZ Leuven RX-beelden door Ziekenhuis 2 over HTTPS',
            en: 'Fetch UZ Leuven RX DICOM images directly into Hospital 2 viewer over HTTPS',
          },
          continuityTags: ['order'],
          rawPayload: `GET /wado-rs/studies/${clinical.rxStudyUid} HTTP/1.1
Host: hub.uzleuven.be
Accept: multipart/related; type="application/dicom"
X-eHealth-Assertion: Bearer <demo-ehealth-assertion>

HTTP/1.1 200 OK
X-Source-Hospital: UZ LEUVEN
StudyInstanceUID: ${clinical.rxStudyUid}
AccessionNumber: ${clinical.rxAccession}
Modality: DX (2 Instances Streamed)`,
          annotations: [
            {
              id: 's6-wado-uid',
              token: clinical.rxStudyUid,
              fieldCode: 'StudyInstanceUID',
              label: 'Federated Study Fetch',
              value: clinical.rxStudyUid,
              continuity: 'order',
              description: {
                nl: 'Geen CD-ROM meer nodig: XDS-I.b haalt de originele DICOM-beelden live op uit het PACS van UZ Leuven.',
                en: 'No burning CDs: XDS-I.b streams the original DICOM study directly from UZ Leuven PACS.',
              },
              provenance: {
                nl: 'KOS manifest van Stap 5 → WADO-RS (Stap 6)',
                en: 'KOS manifest from Step 5 → WADO-RS (Step 6)',
              },
            },
          ],
        },
      ];

    case 7:
      return [
        {
          id: 'step7-lab',
          stepId: 7,
          triggerKey: 'lab_orm_oru',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORM^O01 + ORU^R01 (LIS)',
          fromNode: 'h2_lis',
          toNode: 'h2_emr',
          fromLabel: `${hosp2} LIS (Lab)`,
          toLabel: `${hosp2} EMR`,
          timestamp: '2026-12-16 12:19:40',
          summary: {
            nl: 'Troponine-I sterk verhoogd (184 ng/L) — aanwijzing voor myocardprikkeling',
            en: 'Troponin-I critically elevated (184 ng/L) indicating myocardial irritation',
          },
          continuityTags: ['identity', 'alert'],
          rawPayload: `MSH|^~\\&|LIS|${hosp2Code}|EMR|${hosp2Code}|20261216121940||ORU^R01|MSG20011|P|2.5
PID|1||${patient.hosp2Pid}^^^${hosp2Code}^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
OBR|1|ORD-LAB-501|LAB-2026-991|CARDIAC_PANEL^Troponine I & Coagulatie|||20261216121400||||||||||54321^${staff.edPhysician}||||F
OBX|1|NM|TROP-I^Troponin I^LN||184|ng/L|<14|H|||F
OBX|2|NM|INR^Coagulation INR^LN||1.04|ratio|0.8-1.2|N|||F`,
          annotations: [
            {
              id: 's7-lab-trop',
              token: '184|ng/L|<14|H',
              fieldCode: 'OBX-5/7/8',
              label: 'High Troponin-I Flag (H)',
              value: '184 ng/L (Ref <14, Abnormal H)',
              continuity: 'alert',
              description: {
                nl: 'Abnormaal vlaggetje "H" (High) waarschuwt onmiddellijk voor hartspierschade.',
                en: 'Abnormal flag "H" (High) immediately alerts the ED team to myocardial injury.',
              },
              provenance: {
                nl: 'Labo-analyser naar LIS (Stap 7)',
                en: 'Lab analyzer via LIS (Step 7)',
              },
            },
            {
              id: 's7-lab-pid',
              token: patient.hosp2Pid,
              fieldCode: 'PID-3',
              label: `${hosp2} PID`,
              value: patient.hosp2Pid,
              continuity: 'identity',
              description: {
                nl: 'Koppelt het labo-resultaat aan hetzelfde Spoed-dossier.',
                en: 'Attaches the lab result to the same ED encounter.',
              },
              provenance: {
                nl: `Spoedopname ${hosp2} (Stap 6)`,
                en: `${hosp2} ED intake (Step 6)`,
              },
            },
          ],
        },
        {
          id: 'step7-ecg',
          stepId: 7,
          triggerKey: 'ecg_store',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-STORE (12-Lead ECG)',
          fromNode: 'h2_diag',
          toNode: 'h2_pacs',
          fromLabel: 'ECG Cart (Spoed)',
          toLabel: `${hosp2} PACS / EMR`,
          timestamp: '2026-12-16 12:21:05',
          summary: {
            nl: 'Archivering 12-afleidingen ECG Waveform met PVC-ritmestoornis',
            en: 'Archive 12-Lead ECG Waveform showing premature ventricular contractions',
          },
          continuityTags: ['identity'],
          rawPayload: `== DICOM C-STORE-RQ (12-Lead ECG Waveform Storage) ==
SOP-Class-UID    : 1.2.840.10008.5.1.4.1.1.9.1.1 (12-lead ECG)
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.hosp2Pid}
(0008,0060) [CS] Modality            = ECG
(0040,B020) [SQ] WaveformSequence    = 500 Hz x 12 Channels (Frequent PVCs)
Status           : 0x0000 (Success)`,
          annotations: [
            {
              id: 's7-ecg-mod',
              token: 'ECG',
              fieldCode: '(0008,0060)',
              label: 'Modality ECG',
              value: 'ECG Waveform',
              description: {
                nl: 'Ook fysiologische signalen zoals ECG worden in DICOM Waveform-objecten opgeslagen.',
                en: 'Physiological waveforms like 12-lead ECGs are archived as standard DICOM objects.',
              },
              provenance: {
                nl: 'Spoed ECG-kar (Stap 7)',
                en: 'ED ECG Cart (Step 7)',
              },
            },
          ],
        },
        {
          id: 'step7-echo',
          stepId: 7,
          triggerKey: 'echo_store',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-STORE (EchoPAC US)',
          fromNode: 'h2_diag',
          toNode: 'h2_pacs',
          fromLabel: 'EchoPAC Ultrasound',
          toLabel: `${hosp2} PACS`,
          timestamp: '2026-12-16 12:24:30',
          summary: {
            nl: 'Multi-frame Echo-loop toont gemigreerde metaalsplinter in rechterventrikel',
            en: 'Multi-frame Echo cine loop shows migrated metal splinter in right ventricle',
          },
          continuityTags: ['identity', 'alert'],
          rawPayload: `== DICOM C-STORE-RQ (Ultrasound Multi-frame Image Storage) ==
SOP-Class-UID    : 1.2.840.10008.5.1.4.1.1.3.1 (US Multi-frame)
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.hosp2Pid}
(0008,0060) [CS] Modality            = US
(0028,0008) [IS] NumberOfFrames      = 120
(0008,1030) [LO] StudyDescription    = Bedside Echo - RV Foreign Body Confirmed
Status           : 0x0000 (Success)`,
          annotations: [
            {
              id: 's7-echo-desc',
              token: 'Bedside Echo - RV Foreign Body Confirmed',
              fieldCode: '(0008,1030)',
              label: 'StudyDescription',
              value: 'RV Foreign Body Confirmed',
              continuity: 'alert',
              description: {
                nl: 'Bevestigt de spoedindicatie: het metaalfragment is in het hart beland!',
                en: 'Confirms emergency surgery: the metallic fragment reached the heart!',
              },
              provenance: {
                nl: 'EchoPAC onderzoek Spoed (Stap 7)',
                en: 'ED EchoPAC exam (Step 7)',
              },
            },
          ],
        },
      ];

    case 8:
      return [
        {
          id: 'step8-or-cstore',
          stepId: 8,
          triggerKey: 'or_cstore',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-STORE (Digital OR Video)',
          fromNode: 'h2_or',
          toNode: 'h2_pacs',
          fromLabel: 'Digital OR 4 Hub',
          toLabel: 'AZM_PROD_PACS',
          timestamp: '2026-12-16 13:52:00',
          summary: {
            nl: 'Endoscopische H.264 chirurgische video gearchiveerd met juiste Transfer Syntax',
            en: 'Endoscopic H.264 surgical video archived with fixed Transfer Syntax & AE Title',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `== DICOM C-STORE-RQ (Video Endoscopic Image Storage) ==
Calling-AE-Title : AZM_OR04_HUB
Called-AE-Title  : AZM_PROD_PACS
SOP-Class-UID    : 1.2.840.10008.5.1.4.1.1.77.1.1.1 (Video Endoscopic)
Transfer-Syntax  : 1.2.840.10008.1.2.4.102 (MPEG-4 AVC/H.264 High Profile)
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.hosp2Pid}
(0020,000D) [UI] StudyInstanceUID    = ${clinical.orStudyUid}
(0008,0060) [CS] Modality            = ES
(0008,1030) [LO] StudyDescription    = Removal Metallic Foreign Body Heart (${staff.cardiacSurgeon})
Status           : 0x0000 (Success — Video Stream Archived)`,
          annotations: [
            {
              id: 's8-ts',
              token: '1.2.840.10008.1.2.4.102',
              fieldCode: '(0002,0010) TransferSyntaxUID',
              label: 'MPEG-4 AVC / H.264',
              value: '1.2.840.10008.1.2.4.102',
              description: {
                nl: 'Comprimeert ruwe HD-endoscopiestream naar DICOM-compatibele H.264 video zodat PACS het aanvaardt.',
                en: 'Compresses raw HD surgical video into DICOM-standard H.264 so PACS accepts storage.',
              },
              provenance: {
                nl: 'Hersteld in Biotechniek Challenge #2 (Stap 8)',
                en: 'Fixed in Biomed Challenge #2 (Step 8)',
              },
            },
            {
              id: 's8-uid',
              token: clinical.orStudyUid,
              fieldCode: '(0020,000D)',
              label: 'OR StudyInstanceUID',
              value: clinical.orStudyUid,
              continuity: 'order',
              description: {
                nl: 'Unieke UID van de OK-video — deze video bekijkt de patiënt thuis in Stap 10 via mynexuzhealth.',
                en: 'Unique UID of the surgical video — streamed by the patient at home in Step 10.',
              },
              provenance: {
                nl: 'Digital OR 4 Capture Box (Stap 8)',
                en: 'Digital OR 4 Capture Box (Step 8)',
              },
            },
          ],
        },
      ];

    case 9:
      return [
        {
          id: 'step9-a02',
          stepId: 9,
          triggerKey: 'adt_a02',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ADT^A02 (Patient Transfer)',
          fromNode: 'h2_emr',
          toNode: 'h2_ward',
          fromLabel: `${hosp2} EMR`,
          toLabel: 'Cardiology Ward 412 / All',
          timestamp: '2026-12-16 14:40:00',
          summary: {
            nl: 'Verhuis patiënt van OK 4 naar verpleegafdeling Cardiologie Kamer 412',
            en: 'Transfer patient from OR 4 to Cardiology Ward Room 412',
          },
          continuityTags: ['identity'],
          rawPayload: `MSH|^~\\&|EMR|${hosp2Code}|ALL|${hosp2Code}|20261216144000||ADT^A02|MSG20041|P|2.5
EVN|A02|20261216144000
PID|1||${patient.hosp2Pid}^^^${hosp2Code}^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
PV1|1|I|CARDIO^412^B1||||55123^${staff.cardiacSurgeon}|||||||||||V99210|
PV1-6_PRIOR|OR4^OPERATIEKWARTIER`,
          annotations: [
            {
              id: 's9-a02-loc',
              token: 'CARDIO^412^B1',
              fieldCode: 'PV1-3',
              label: 'Assigned Patient Location',
              value: 'Cardiology Room 412 Bed 1',
              description: {
                nl: 'Past in één klap apotheek, voeding, verpleegoproep en monitoring aan op de nieuwe kamer.',
                en: 'Updates pharmacy, dietary, nurse-call, and monitoring systems to the new ward bed.',
              },
              provenance: {
                nl: 'Verpleegkundige mutatie (Stap 9)',
                en: 'Ward transfer action (Step 9)',
              },
            },
          ],
        },
        {
          id: 'step9-a03',
          stepId: 9,
          triggerKey: 'adt_a03',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ADT^A03 (Discharge)',
          fromNode: 'h2_emr',
          toNode: 'h2_pacs',
          fromLabel: `${hosp2} EMR`,
          toLabel: 'All Hospital Subsystems',
          timestamp: '2026-12-19 10:30:00',
          summary: {
            nl: 'Ontslag uit ziekenhuis na 3 dagen monitoring',
            en: 'Hospital discharge after 3 days of cardiac monitoring',
          },
          continuityTags: ['identity'],
          rawPayload: `MSH|^~\\&|EMR|${hosp2Code}|ALL|${hosp2Code}|20261219103000||ADT^A03|MSG20088|P|2.5
EVN|A03|20261219103000
PID|1||${patient.hosp2Pid}^^^${hosp2Code}^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
PV1|1|I|CARDIO^412^B1|||||||||||||||||||||||||||||||||||||||||20261219103000`,
          annotations: [
            {
              id: 's9-a03-pid',
              token: patient.inszRaw,
              fieldCode: 'PID-3',
              label: 'National INSZ',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Sluit de opname-episode af en koppelt aan het INSZ.',
                en: 'Closes the inpatient encounter tied to INSZ.',
              },
              provenance: {
                nl: 'Ontslagbalie (Stap 9)',
                en: 'Discharge workflow (Step 9)',
              },
            },
          ],
        },
        {
          id: 'step9-xds',
          stepId: 9,
          triggerKey: 'xds_discharge',
          protocol: 'xds',
          format: 'xml',
          typeLabel: 'IHE XDS.b / XDS-I.b (ITI-41)',
          fromNode: 'h2_emr',
          toNode: 'ehealth_hub',
          fromLabel: `${hosp2} EMR`,
          toLabel: 'Vlaamse eHealth Hub',
          timestamp: '2026-12-19 10:32:10',
          summary: {
            nl: 'Publicatie ontslagbrief + OK-video KOS manifest naar Vlaamse eHealth Hub',
            en: 'Publish discharge letter + surgical video KOS manifest to Vlaamse eHealth Hub',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `<ProvideAndRegisterDocumentSetRequest xmlns="urn:ihe:iti:xds-b:2007">
  <Document id="DISCHARGE_AZM">
    <PatientID>${patient.inszRaw}</PatientID>
    <Title>Ontslagbrief Cardiochirurgie - ${staff.cardiacSurgeon}</Title>
    <Summary>Metaalsplinter succesvol verwijderd uit rechterventrikel (voorgeschiedenis metaalsplinter oog). Patiënt klaagt nog over pijnlijke rechterknie na val bij syncope; verdere opvolging knie aangewezen.</Summary>
    <SurgicalVideoKOS>${clinical.orStudyUid}</SurgicalVideoKOS>
  </Document>
</ProvideAndRegisterDocumentSetRequest>`,
          annotations: [
            {
              id: 's9-xds-sum',
              token: 'voorgeschiedenis metaalsplinter oog',
              fieldCode: 'XDS Summary',
              label: 'Residual Splinter History',
              value: 'Metaalsplinter history documented',
              continuity: 'alert',
              description: {
                nl: 'Bevestigt ook vanuit Ziekenhuis 2 het metaalverleden op de eHealth Hub.',
                en: 'Reinforces the metallic foreign body history on the Vlaamse eHealth Hub.',
              },
              provenance: {
                nl: `Ontslagbrief ${hosp2} (Stap 9)`,
                en: `${hosp2} discharge summary (Step 9)`,
              },
            },
            {
              id: 's9-xds-vid',
              token: clinical.orStudyUid,
              fieldCode: 'SurgicalVideoKOS',
              label: 'OR Video StudyInstanceUID',
              value: clinical.orStudyUid,
              continuity: 'order',
              description: {
                nl: 'Maakt de OK-video vindbaar voor de patiënt via mynexuzhealth en andere artsen.',
                en: 'Makes the surgical video discoverable for the patient app and follow-up physicians.',
              },
              provenance: {
                nl: 'Uit Digital OR C-STORE (Stap 8)',
                en: 'From Digital OR C-STORE (Step 8)',
              },
            },
          ],
        },
      ];

    case 10:
      return [
        {
          id: 'step10-fhir-doc',
          stepId: 10,
          triggerKey: 'fhir_docref',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'HL7 FHIR R4 MHD (DocumentReference)',
          fromNode: 'patient_phone',
          toNode: 'uzl_fhir',
          fromLabel: 'mynexuzhealth App',
          toLabel: 'FHIR Gateway (MHD)',
          timestamp: '2026-12-19 16:04:10',
          summary: {
            nl: 'Ophalen van verslagen (RX UZ Leuven + Ontslagbrief Ziekenhuis 2) via FHIR',
            en: 'Fetch clinical reports (UZL RX + Hospital 2 Discharge) via FHIR MHD',
          },
          continuityTags: ['identity'],
          rawPayload: `GET /fhir/DocumentReference?patient.identifier=urn:be:insz|${patient.inszRaw} HTTP/1.1
Host: api.mynexuzhealth.be
Authorization: Bearer <demo-itsme-oauth2-token>

HTTP/1.1 200 OK
{
  "resourceType": "Bundle",
  "type": "searchset",
  "total": 2,
  "entry": [
    { "resource": { "resourceType": "DocumentReference", "description": "RX Schedel & Oogkassen (${staff.radiologist})" } },
    { "resource": { "resourceType": "DocumentReference", "description": "Ontslagbrief Cardiochirurgie (${hosp2})" } }
  ]
}`,
          annotations: [
            {
              id: 's10-doc-insz',
              token: patient.inszRaw,
              fieldCode: 'patient.identifier',
              label: 'INSZ Query Parameter',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'itsme/eID-login koppelt de smartphone-sessie aan het Belgisch INSZ.',
                en: 'itsme/eID login binds the mobile session to the patient’s Belgian INSZ.',
              },
              provenance: {
                nl: 'itsme authenticatie in mynexuzhealth (Stap 10)',
                en: 'itsme authentication in mynexuzhealth (Step 10)',
              },
            },
          ],
        },
        {
          id: 'step10-qido',
          stepId: 10,
          triggerKey: 'qido_studies',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'DICOMweb QIDO-RS (Query Studies)',
          fromNode: 'patient_phone',
          toNode: 'uzl_pacs',
          fromLabel: 'mynexuzhealth App',
          toLabel: 'DICOMweb Server',
          timestamp: '2026-12-19 16:04:18',
          summary: {
            nl: 'Opvragen beschikbare beeldvormingsstudies (RX + Digital OR Video)',
            en: 'Query available imaging studies (RX + Digital OR Video) over REST JSON',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `GET /dicom-web/studies?PatientID=${patient.uzlPid} HTTP/1.1
Host: dicomweb.mynexuzhealth.be

HTTP/1.1 200 OK
[
  {
    "0020000D": { "vr": "UI", "Value": ["${clinical.rxStudyUid}"] },
    "00080050": { "vr": "SH", "Value": ["${clinical.rxAccession}"] },
    "00080060": { "vr": "CS", "Value": ["DX"] },
    "00081030": { "vr": "LO", "Value": ["RX Schedel en Oogkassen"] }
  },
  {
    "0020000D": { "vr": "UI", "Value": ["${clinical.orStudyUid}"] },
    "00080060": { "vr": "CS", "Value": ["ES"] },
    "00081030": { "vr": "LO", "Value": ["Removal Metallic Foreign Body Heart"] }
  }
]`,
          annotations: [
            {
              id: 's10-qido-rx',
              token: clinical.rxStudyUid,
              fieldCode: '(0020,000D)',
              label: 'RX StudyInstanceUID',
              value: clinical.rxStudyUid,
              continuity: 'order',
              description: {
                nl: 'Dezelfde StudyInstanceUID uit Stap 4 wordt via JSON gevonden.',
                en: 'The exact StudyInstanceUID from Step 4 is discovered via REST JSON.',
              },
              provenance: {
                nl: 'DICOM C-STORE Stap 4',
                en: 'DICOM C-STORE Step 4',
              },
            },
          ],
        },
        {
          id: 'step10-wado',
          stepId: 10,
          triggerKey: 'wado_video',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'DICOMweb WADO-RS (HTTPS Media Stream)',
          fromNode: 'uzl_pacs',
          toNode: 'patient_phone',
          fromLabel: 'DICOMweb Server',
          toLabel: 'mynexuzhealth App',
          timestamp: '2026-12-19 16:05:02',
          summary: {
            nl: 'Streamen van OK-video en RX-beelden naar de smartphone via HTTPS',
            en: 'Stream surgery video & X-ray images to the smartphone over HTTPS',
          },
          continuityTags: ['order'],
          rawPayload: `GET /dicom-web/studies/${clinical.orStudyUid}/series/1/instances/1/frames/1 HTTP/1.1
Host: dicomweb.mynexuzhealth.be
Accept: video/mp4, image/jpeg

HTTP/1.1 200 OK
Content-Type: video/mp4
X-DICOM-Transfer-Syntax: 1.2.840.10008.1.2.4.102 (H.264)
[Streaming 1080p Endoscopic MP4 & Rendered DX JPEG Frames to Smartphone]`,
          annotations: [
            {
              id: 's10-wado-or',
              token: clinical.orStudyUid,
              fieldCode: 'WADO-RS StudyUID',
              label: 'Streaming OR Video UID',
              value: clinical.orStudyUid,
              continuity: 'order',
              description: {
                nl: 'Dankzij DICOMweb (HTTPS) heeft een patiënt thuis géén ziekenhuis-VPN of zware DICOM-viewer nodig.',
                en: 'Thanks to DICOMweb over HTTPS, patients need no VPN or desktop DICOM software at home.',
              },
              provenance: {
                nl: 'Digital OR Stap 8 → WADO-RS (Stap 10)',
                en: 'Digital OR Step 8 → WADO-RS (Step 10)',
              },
            },
          ],
        },
      ];

    case 11:
      return [
        {
          id: 'step11-fhir-appt',
          stepId: 11,
          triggerKey: 'fhir_appt',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'HL7 FHIR POST /Appointment',
          fromNode: 'patient_phone',
          toNode: 'uzl_fhir',
          fromLabel: 'mynexuzhealth App',
          toLabel: 'UZ Leuven FHIR Server',
          timestamp: '2026-12-19 16:12:45',
          summary: {
            nl: 'Patiënt boekt zelf opvolgafspraak MRI Rechterknie via FHIR REST API',
            en: 'Patient self-books Right Knee MRI appointment via FHIR REST API',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `POST /fhir/Appointment HTTP/1.1
Host: fhir.uzleuven.be
Content-Type: application/fhir+json

{
  "resourceType": "Appointment",
  "status": "booked",
  "serviceType": [{
    "coding": [{ "system": "urn:uzleuven:exams", "code": "MRI_KNEE_R", "display": "MRI Knie Rechts" }]
  }],
  "reasonCode": [{ "text": "Pijnlijke knie na val bij syncope" }],
  "start": "2026-12-20T10:30:00+01:00",
  "participant": [{
    "actor": {
      "identifier": { "system": "urn:be:insz", "value": "${patient.inszRaw}" },
      "display": "${fullName}"
    },
    "status": "accepted"
  }]
}`,
          annotations: [
            {
              id: 's11-fhir-code',
              token: 'MRI_KNEE_R',
              fieldCode: 'serviceType.coding.code',
              label: 'Requested Exam Code',
              value: 'MRI_KNEE_R',
              continuity: 'order',
              description: {
                nl: 'Gestructureerde onderzoekscode die de integratie-engine omzet naar een RIS-order.',
                en: 'Structured exam code translated by Mirth Connect into a RIS order.',
              },
              provenance: {
                nl: 'Geselecteerd in mynexuzhealth (Stap 11)',
                en: 'Selected in mynexuzhealth (Step 11)',
              },
            },
            {
              id: 's11-fhir-insz',
              token: patient.inszRaw,
              fieldCode: 'participant.actor.identifier',
              label: 'Patient INSZ',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Identificeert de patiënt ondubbelzinnig in het UZ Leuven FHIR-endpoint.',
                en: 'Unambiguously identifies the patient at the UZ Leuven FHIR endpoint.',
              },
              provenance: {
                nl: 'mynexuzhealth profiel (Stap 10-11)',
                en: 'mynexuzhealth profile (Step 10-11)',
              },
            },
          ],
        },
        {
          id: 'step11-mirth-orm',
          stepId: 11,
          triggerKey: 'mirth_orm_mri',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORM^O01 (via Mirth Connect)',
          fromNode: 'uzl_fhir',
          toNode: 'uzl_ris',
          fromLabel: 'Mirth Integration Engine',
          toLabel: 'UZ Leuven RIS',
          timestamp: '2026-12-19 16:12:46',
          summary: {
            nl: 'Mirth Connect vertaalt FHIR Appointment naar klassieke HL7v2 ORM^O01',
            en: 'Mirth Connect translates FHIR Appointment into internal HL7v2 ORM^O01',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `MSH|^~\\&|MIRTH_FHIR|UZLEUVEN|RIS|UZLEUVEN|20261219161246||ORM^O01|MSG00044|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
ORC|NW|${clinical.mriOrderId}|||SC||||20261220103000|||10001^${patient.gpName}
OBR|1|${clinical.mriOrderId}|ACC-UZL-2026-00850|MRI_KNEE_R^MRI Knie Rechts^UZL|||||||||Pijnlijke knie na val bij syncope`,
          annotations: [
            {
              id: 's11-orm-mri',
              token: clinical.mriOrderId,
              fieldCode: 'ORC-2 / OBR-2',
              label: 'MRI Placer Order ID',
              value: clinical.mriOrderId,
              continuity: 'order',
              description: {
                nl: 'Nieuw MRI-ordernummer dat in Stap 13 met een CA (Cancel) bericht geannuleerd moet worden!',
                en: 'New MRI order ID that will be cancelled in Step 13 via an ORC|CA message!',
              },
              provenance: {
                nl: 'Gegenereerd door Mirth Connect uit FHIR Appointment (Stap 11)',
                en: 'Generated by Mirth Connect from FHIR Appointment (Step 11)',
              },
            },
          ],
        },
      ];

    case 12:
      return [
        {
          id: 'step12-encounter',
          stepId: 12,
          triggerKey: 'fhir_encounter',
          protocol: 'fhir',
          format: 'http-json',
          typeLabel: 'HL7 FHIR POST /Encounter (Arrived)',
          fromNode: 'patient_phone',
          toNode: 'uzl_fhir',
          fromLabel: 'mynexuzhealth App',
          toLabel: 'UZ Leuven FHIR Server',
          timestamp: '2026-12-20 10:18:05',
          summary: {
            nl: 'Mobiele zelfaanmelding aan ziekenhuispoort (geen loket nodig)',
            en: 'Mobile self-check-in at hospital entrance (bypassing main reception)',
          },
          continuityTags: ['identity'],
          rawPayload: `POST /fhir/Encounter HTTP/1.1
Host: fhir.uzleuven.be
Content-Type: application/fhir+json

{
  "resourceType": "Encounter",
  "status": "arrived",
  "class": { "code": "AMB", "display": "ambulatory" },
  "subject": {
    "identifier": { "system": "urn:be:insz", "value": "${patient.inszRaw}" },
    "display": "${fullName}"
  },
  "location": [{
    "location": { "display": "UZL-RAD-214 (Radiologie Route 214)" },
    "status": "active"
  }]
}`,
          annotations: [
            {
              id: 's12-enc-status',
              token: '"arrived"',
              fieldCode: 'Encounter.status',
              label: 'Arrival Trigger',
              value: 'arrived',
              description: {
                nl: 'Zet de patiënt meteen op de wachtlijst van Radiologie Route 214 zonder papierwerk aan de hoofdbalie.',
                en: 'Places the patient directly on the Radiology Route 214 queue without main-desk queuing.',
              },
              provenance: {
                nl: 'Mobiele check-in mynexuzhealth (Stap 12)',
                en: 'Mobile check-in in mynexuzhealth (Step 12)',
              },
            },
          ],
        },
        {
          id: 'step12-adt',
          stepId: 12,
          triggerKey: 'adt_arrival',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ADT^A08 (Arrival Update)',
          fromNode: 'uzl_fhir',
          toNode: 'uzl_kws',
          fromLabel: 'FHIR Gateway',
          toLabel: 'KWS & RIS (Route 214)',
          timestamp: '2026-12-20 10:18:06',
          summary: {
            nl: 'Statusupdate aankomst naar KWS en Radiologie Balie Route 214',
            en: 'Forward arrival status to KWS and Radiology Reception Route 214',
          },
          continuityTags: ['identity'],
          rawPayload: `MSH|^~\\&|FHIR_GW|UZLEUVEN|KWS|UZLEUVEN|20261220101806||ADT^A08|MSG00051|P|2.5
EVN|A08|20261220101806
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
PV1|1|O|RAD^ROUTE214^UZL||||12345^${staff.radiologist}|||||||||||V2026099`,
          annotations: [
            {
              id: 's12-adt-loc',
              token: 'RAD^ROUTE214^UZL',
              fieldCode: 'PV1-3',
              label: 'Radiology Route 214',
              value: 'RAD^ROUTE214^UZL',
              description: {
                nl: 'Patiënt verschijnt als "Aangemeld" op het scherm van de radiologiebalie.',
                en: 'Patient immediately appears as "Checked In" on the Radiology Reception screen.',
              },
              provenance: {
                nl: 'Vertaald vanuit FHIR Encounter (Stap 12)',
                en: 'Translated from FHIR Encounter (Step 12)',
              },
            },
          ],
        },
      ];

    case 13:
      return [
        {
          id: 'step13-cancel-mri',
          stepId: 13,
          triggerKey: 'orm_cancel_mri',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORM^O01 (Cancel MRI - ORC|CA)',
          fromNode: 'uzl_kws',
          toNode: 'uzl_mri',
          fromLabel: 'KWS / RIS',
          toLabel: 'MRI Modality Worklist',
          timestamp: '2026-12-20 10:22:10',
          summary: {
            nl: 'Annulatie onveilige 3T MRI-aanvraag wegens metaalsplinter-alarm',
            en: 'Cancel unsafe 3T MRI order due to metallic splinter alert',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `MSH|^~\\&|RIS|UZLEUVEN|MRI_MWL|UZLEUVEN|20261220102210||ORM^O01|MSG00060|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
ORC|CA|${clinical.mriOrderId}|||CA||||20261220102210|||12345^${staff.radiologist}
OBR|1|${clinical.mriOrderId}|ACC-UZL-2026-00850|MRI_KNEE_R^MRI Knie Rechts^UZL|||||||||GEANNULEERD: MRI contra-indicatie (metaalsplinter)`,
          annotations: [
            {
              id: 's13-ca',
              token: `CA|${clinical.mriOrderId}`,
              fieldCode: 'ORC-1 / ORC-2',
              label: 'Order Control = CA (Cancel)',
              value: `CA ${clinical.mriOrderId}`,
              continuity: 'order',
              description: {
                nl: 'ORC-1 = "CA" (Cancel Order) verwijdert het onderzoek uit de MRI Modality Worklist zodat het toestel de scan blokkeert.',
                en: 'ORC-1 = "CA" (Cancel Order) removes the exam from the MRI Modality Worklist.',
              },
              provenance: {
                nl: `Safety beslissing door ${staff.radiologist} (Stap 13)`,
                en: `Safety override by ${staff.radiologist} (Step 13)`,
              },
            },
            {
              id: 's13-ca-alert',
              token: 'GEANNULEERD: MRI contra-indicatie (metaalsplinter)',
              fieldCode: 'OBR-13',
              label: 'Cancellation Reason',
              value: 'MRI contra-indicatie (metaalsplinter)',
              continuity: 'alert',
              description: {
                nl: 'Documenteert waarom de MRI niet doorging op basis van de eerdere ORU^R01 & XDS-data.',
                en: 'Documents why the MRI was aborted based on prior ORU^R01 & XDS alerts.',
              },
              provenance: {
                nl: 'Stap 5 ORU^R01 + Stap 9 XDS → Stap 13 Safety Catch',
                en: 'Step 5 ORU^R01 + Step 9 XDS → Step 13 Safety Catch',
              },
            },
          ],
        },
        {
          id: 'step13-new-ct',
          stepId: 13,
          triggerKey: 'orm_new_ct',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORM^O01 (New CT Order - ORC|NW)',
          fromNode: 'uzl_kws',
          toNode: 'uzl_ct',
          fromLabel: 'KWS / RIS',
          toLabel: 'CT Modality Worklist',
          timestamp: '2026-12-20 10:22:15',
          summary: {
            nl: 'Nieuwe veilige CT Knie order naar CT Modality Worklist',
            en: 'New safe CT Knee order dispatched to CT Modality Worklist',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `MSH|^~\\&|RIS|UZLEUVEN|CT_MWL|UZLEUVEN|20261220102215||ORM^O01|MSG00061|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
ORC|NW|${clinical.ctOrderId}|||SC||||20261220102215|||12345^${staff.radiologist}
OBR|1|${clinical.ctOrderId}|${clinical.ctAccession}|CT_KNEE_R^CT Knie Rechts^UZL|||||||||MRI contra-indicatie wegens metaalsplinter; trauma knie na syncope`,
          annotations: [
            {
              id: 's13-ct-acc',
              token: clinical.ctAccession,
              fieldCode: 'OBR-3',
              label: 'New CT AccessionNumber',
              value: clinical.ctAccession,
              continuity: 'order',
              description: {
                nl: 'Nieuw AccessionNumber voor de vervangende CT Knie.',
                en: 'Fresh AccessionNumber assigned for the replacement Knee CT.',
              },
              provenance: {
                nl: 'RIS Order Swap (Stap 13)',
                en: 'RIS Order Swap (Step 13)',
              },
            },
          ],
        },
      ];

    case 14:
      return [
        {
          id: 'step14-cfind',
          stepId: 14,
          triggerKey: 'ct_cfind',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-FIND (CT Worklist)',
          fromNode: 'uzl_ct',
          toNode: 'uzl_ris',
          fromLabel: 'UZL_CT_RM01',
          toLabel: 'UZL_RIS_MWL',
          timestamp: '2026-12-20 10:28:00',
          summary: {
            nl: 'CT-scanner vraagt Modality=CT werklijst op en ontvangt CT_KNEE_R',
            en: 'CT scanner queries Modality=CT worklist and receives CT_KNEE_R',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `== DICOM C-FIND-RQ / C-FIND-RSP (Modality = CT) ==
(0008,0060) [CS] Modality            = CT
(0040,0002) [DA] ScheduledStepDate   = 20261220
-- Returned Match --
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.uzlPid}
(0008,0050) [SH] AccessionNumber     = ${clinical.ctAccession}
(0040,0007) [LO] ScheduledStepDesc   = CT_KNEE_R^CT Knie Rechts`,
          annotations: [
            {
              id: 's14-ct-acc',
              token: clinical.ctAccession,
              fieldCode: '(0008,0050)',
              label: 'CT AccessionNumber',
              value: clinical.ctAccession,
              continuity: 'order',
              description: {
                nl: 'De geannuleerde MRI is verdwenen; de CT-scanner pikt meteen het juiste CT-order op.',
                en: 'The cancelled MRI is gone; the CT console picks up the replacement CT order.',
              },
              provenance: {
                nl: 'Uit ORM^O01 (Stap 13)',
                en: 'From ORM^O01 (Step 13)',
              },
            },
          ],
        },
        {
          id: 'step14-cstore',
          stepId: 14,
          triggerKey: 'ct_cstore',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-STORE (CT Knee)',
          fromNode: 'uzl_ct',
          toNode: 'uzl_pacs',
          fromLabel: 'UZL_CT_RM01',
          toLabel: 'UZL_PACS_SCP',
          timestamp: '2026-12-20 10:34:20',
          summary: {
            nl: 'Archivering CT Knie rechts reconstructie naar PACS',
            en: 'Archive Right Knee CT reconstruction slices to PACS',
          },
          continuityTags: ['identity', 'order'],
          rawPayload: `== DICOM C-STORE-RQ (CT Image Storage) ==
SOP-Class-UID    : 1.2.840.10008.5.1.4.1.1.2 (CT Image Storage)
(0010,0010) [PN] PatientName         = ${hl7Name}
(0010,0020) [LO] PatientID           = ${patient.uzlPid}
(0008,0050) [SH] AccessionNumber     = ${clinical.ctAccession}
(0008,0060) [CS] Modality            = CT
(0008,1030) [LO] StudyDescription    = CT Knie Rechts (Veilig Alternatief)
Status           : 0x0000 (Success — 180 Slices Stored)`,
          annotations: [
            {
              id: 's14-store-acc',
              token: clinical.ctAccession,
              fieldCode: '(0008,0050)',
              label: 'CT AccessionNumber',
              value: clinical.ctAccession,
              continuity: 'order',
              description: {
                nl: 'Garandeert sluitende koppeling tussen CT-reconstructies en het eindverslag.',
                en: 'Ensures strict linkage between CT slices and the final report.',
              },
              provenance: {
                nl: 'C-FIND MWL (Stap 14)',
                en: 'C-FIND MWL (Step 14)',
              },
            },
          ],
        },
        {
          id: 'step14-cmove',
          stepId: 14,
          triggerKey: 'pacs_cmove',
          protocol: 'dicom',
          format: 'dicom',
          typeLabel: 'DICOM C-MOVE (Prior RX Prefetch)',
          fromNode: 'uzl_pacs',
          toNode: 'uzl_ris',
          fromLabel: 'UZL_PACS_SCP',
          toLabel: 'UZL_RAD_WS01 (Workstation)',
          timestamp: '2026-12-20 10:35:05',
          summary: {
            nl: 'PACS pusht voorafgaande RX-studie via C-MOVE naar radiologen-werkstation',
            en: 'PACS pushes prior RX study via C-MOVE to radiologist workstation',
          },
          continuityTags: ['order'],
          rawPayload: `== DICOM C-MOVE-RQ (Study Root Query/Retrieve - MOVE) ==
Calling-AE-Title : UZL_RAD_WS01
Called-AE-Title  : UZL_PACS_SCP
Move-Destination : UZL_RAD_WS01
(0008,0052) [CS] QueryRetrieveLevel  = STUDY
(0020,000D) [UI] StudyInstanceUID    = ${clinical.rxStudyUid}
-- Sub-Operation: PACS opens C-STORE to UZL_RAD_WS01 --
Status           : 0x0000 (2 Completed, 0 Failed, 0 Warning)`,
          annotations: [
            {
              id: 's14-cmove-dest',
              token: 'UZL_RAD_WS01',
              fieldCode: 'MoveDestination AE',
              label: 'Target Workstation AE',
              value: 'UZL_RAD_WS01',
              description: {
                nl: 'Bij C-MOVE vraagt toestel A aan het PACS om beelden te C-STORE’n naar een derde AE Title (MoveDestination).',
                en: 'In C-MOVE, a client instructs PACS to open a separate C-STORE connection to the target AE Title.',
              },
              provenance: {
                nl: 'Biotechniek Challenge #3 (Stap 14)',
                en: 'Biomed Challenge #3 (Step 14)',
              },
            },
            {
              id: 's14-cmove-uid',
              token: clinical.rxStudyUid,
              fieldCode: '(0020,000D)',
              label: 'Prior RX StudyInstanceUID',
              value: clinical.rxStudyUid,
              continuity: 'order',
              description: {
                nl: 'Haalt de allereerste RX-studie uit Stap 4 terug naast de nieuwe CT-scan ter vergelijking.',
                en: 'Prefetches the original Step 4 RX study alongside the new CT for radiologist comparison.',
              },
              provenance: {
                nl: 'RX Opname Stap 4 → C-MOVE (Stap 14)',
                en: 'Step 4 RX Acquisition → C-MOVE (Step 14)',
              },
            },
          ],
        },
      ];

    case 15:
      return [
        {
          id: 'step15-oru-final',
          stepId: 15,
          triggerKey: 'oru_ct_final',
          protocol: 'hl7v2',
          format: 'hl7v2',
          typeLabel: 'HL7v2 ORU^R01 + XDS ITI-41 (Final CT)',
          fromNode: 'uzl_ris',
          toNode: 'ehealth_hub',
          fromLabel: 'UZ Leuven RIS → eHealth Hub',
          toLabel: 'KWS / GP / mynexuzhealth',
          timestamp: '2026-12-20 11:10:00',
          summary: {
            nl: 'Definitief CT Knie verslag (botkneuzing, geen fractuur) naar KWS, eHealth Hub & app',
            en: 'Final Knee CT report (bone bruise, no fracture) sent to KWS, eHealth Hub & app',
          },
          continuityTags: ['identity', 'order', 'alert'],
          rawPayload: `MSH|^~\\&|RIS|UZLEUVEN|KWS|UZLEUVEN|20261220111000||ORU^R01|MSG00099|P|2.5
PID|1||${patient.uzlPid}^^^UZL^PI~${patient.inszRaw}^^^BE-INSZ^NNBEL||${hl7Name}||${patient.dob}|${patient.sex}
OBR|1|${clinical.ctOrderId}|${clinical.ctAccession}|CT_KNEE_R^CT Knie Rechts^UZL|||20261220103420||||||||||12345^${staff.radiologist}||||F
OBX|1|TX|IMP^Impression^LN||Lichte botkneuzing mediale femurcondyl rechts, geen fractuur. Scan veilig uitgevoerd via CT gezien bekende metaalsplinter-voorgeschiedenis.||||||F`,
          annotations: [
            {
              id: 's15-insz',
              token: patient.inszRaw,
              fieldCode: 'PID-3',
              label: 'Belgian INSZ',
              value: patient.inszRaw,
              continuity: 'identity',
              description: {
                nl: 'Sluit de volledige keten van Stap 1 t.e.m. Stap 15 op basis van het nationale INSZ.',
                en: 'Closes the entire clinical loop from Step 1 to Step 15 under the national INSZ.',
              },
              provenance: {
                nl: 'eID-chip (Stap 1 → Stap 15)',
                en: 'eID chip (Step 1 → Step 15)',
              },
            },
            {
              id: 's15-ct-acc',
              token: clinical.ctAccession,
              fieldCode: 'OBR-3',
              label: 'CT AccessionNumber',
              value: clinical.ctAccession,
              continuity: 'order',
              description: {
                nl: 'Verbindt het definitieve CT-verslag aan de CT-beelden en de melding in mynexuzhealth.',
                en: 'Binds the final CT report to the CT images and mynexuzhealth push notification.',
              },
              provenance: {
                nl: 'Order swap (Stap 13 → Stap 15)',
                en: 'Order swap (Step 13 → Step 15)',
              },
            },
            {
              id: 's15-alert',
              token: 'metaalsplinter-voorgeschiedenis',
              fieldCode: 'OBX-5',
              label: 'Closed Safety Loop',
              value: 'Metaalsplinter safety loop closed',
              continuity: 'alert',
              description: {
                nl: 'Het volledige patiënttraject bewijst waarom gestandaardiseerde interoperabiliteit levens redt.',
                en: 'Complete trajectory demonstrating how standardized interoperability protects patient safety.',
              },
              provenance: {
                nl: 'Volledige keten Stap 1 → 5 → 6 → 9 → 13 → 15',
                en: 'End-to-end chain Step 1 → 5 → 6 → 9 → 13 → 15',
              },
            },
          ],
        },
      ];

    default:
      return [];
  }
}

export function buildAllMessages(state: GlobalState): WireMessage[] {
  const all: WireMessage[] = [];
  for (let step = 1; step <= 15; step++) {
    all.push(...buildMessagesForStep(step, state));
  }
  return all;
}
