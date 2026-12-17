import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Maximize2, Presentation, X } from 'lucide-react';
import type { Language, LocalizedText } from '../types/journey';

interface SlideAid {
  file: string;
  title: LocalizedText;
  caption: LocalizedText;
}

export const SLIDE_AIDS: Record<number, SlideAid[]> = {
  1: [
    {
      file: 'slide-01-eid-desk.jpg',
      title: { nl: 'Onthaalbalie & eID-lezer', en: 'Registration Desk & eID Reader' },
      caption: {
        nl: 'Fysieke opstelling aan Inschrijvingen met Belgische eID-kaartlezer en polsbandprinter.',
        en: 'Real-world registration desk setup with Belgian eID card reader and wristband printer.',
      },
    },
    {
      file: 'slide-01-eid-popup.jpg',
      title: { nl: 'eID-chip Import Dialoog', en: 'eID Chip Import Dialog' },
      caption: {
        nl: 'Uitlezen van Rijksregisternummer (INSZ), geboortedatum en adres van de eID-chip.',
        en: 'Reading the national INSZ identifier, birth date, and address directly from the eID chip.',
      },
    },
    {
      file: 'slide-01-his-intake.jpg',
      title: { nl: 'HIS Opname & ADT^A04', en: 'HIS Intake & ADT^A04' },
      caption: {
        nl: 'Registratiescherm met Therapeutische Relatie en verzonden HL7v2 ADT^A04.',
        en: 'Registration screen showing active Therapeutic Relationship and outgoing HL7v2 ADT^A04.',
      },
    },
  ],
  2: [
    {
      file: 'slide-02-cliniccam-stow.jpg',
      title: { nl: 'ClinicCam Companion (STOW-RS)', en: 'ClinicCam Companion (STOW-RS)' },
      caption: {
        nl: 'Klinische smartphonefoto die als DICOM VL-object via STOW-RS naar PACS wordt geüpload.',
        en: 'Clinical smartphone eye capture uploaded as a DICOM object via STOW-RS to PACS.',
      },
    },
    {
      file: 'slide-02-medix-order.jpg',
      title: { nl: 'EPD Aanvraag (ORM^O01)', en: 'EMR Order Entry (ORM^O01)' },
      caption: {
        nl: 'Orderformulier RX Orbita/Schedel met spoedvlag en waarschuwing voor metaalsplinter.',
        en: 'RX Orbit/Skull order entry screen flagging urgent priority and suspected metal splinter.',
      },
    },
  ],
  3: [
    {
      file: 'slide-03-dicom-config.jpg',
      title: { nl: 'DICOM Node Configuratie', en: 'DICOM Node Configuration' },
      caption: {
        nl: 'Technicusmodus met A-ASSOCIATE-RJ fout op WORKLIST en C-ECHO verificatie.',
        en: 'Service console showing A-ASSOCIATE-RJ on WORKLIST and DICOM C-ECHO verification.',
      },
    },
    {
      file: 'slide-03-rx-room.jpg',
      title: { nl: 'RX Zaal 2 Opstelling', en: 'RX Room 2 Hardware' },
      caption: {
        nl: 'Plafondstatief, Bucky-tafel, wandstatief en afgeschermde bedieningsruimte.',
        en: 'Overhead tube crane, Bucky table, upright detector, and shielded control booth.',
      },
    },
  ],
  4: [
    {
      file: 'slide-04-mwl-cfind.jpg',
      title: { nl: 'Modality Worklist (C-FIND)', en: 'Modality Worklist (C-FIND)' },
      caption: {
        nl: 'Werklijst op het RX-toestel opgehaald via DICOM C-FIND met AccessionNumber.',
        en: 'Modality Worklist populated via DICOM C-FIND with patient ID and AccessionNumber.',
      },
    },
    {
      file: 'slide-04-xray-acquire.jpg',
      title: { nl: 'RX Opname & C-STORE', en: 'RX Acquisition & C-STORE' },
      caption: {
        nl: 'Acquisitieconsole (82 kV, 12.5 mAs) met directe C-STORE archivering naar PACS.',
        en: 'Acquisition console (82 kV, 12.5 mAs) archiving the cranial X-ray via C-STORE.',
      },
    },
  ],
  5: [
    {
      file: 'slide-05-ris-pacs.jpg',
      title: { nl: 'RIS Werklijst & PACS Viewer', en: 'RIS Worklist & PACS Viewer' },
      caption: {
        nl: 'Radioloog meet corpus alienum (1.8 mm) in rechter orbita en dicteert verslag.',
        en: 'Radiologist measures 1.8 mm metallic foreign body in right orbit and dictates report.',
      },
    },
    {
      file: 'slide-05-reading-room.jpg',
      title: { nl: 'Verslagzaal Werkstation', en: 'Diagnostic Reading Room' },
      caption: {
        nl: 'Ergonomische verslagplek met kalibratie-diagnostische monitoren en dicteermicrofoon.',
        en: 'Diagnostic reporting workstation with dual grayscale monitors, RIS screen, and mic.',
      },
    },
    {
      file: 'slide-05-ehealth-hub.jpg',
      title: { nl: 'Regionale eHealth Hub', en: 'Regional eHealth Hub' },
      caption: {
        nl: 'Gepubliceerde verslagen, XDS-beeldlinks en audit trail op de Belgische hub.',
        en: 'Published reports, DICOM imaging links, and access audit trail on the eHealth Hub.',
      },
    },
  ],
  6: [
    {
      file: 'slide-06-ed-board.jpg',
      title: { nl: 'Spoed Overzichtsbord', en: 'ED Tracking Board' },
      caption: {
        nl: 'Triagebord toont alert: "Elders gekend: beelden beschikbaar via hub".',
        en: 'Emergency tracking board highlighting external imaging & report available via Hub.',
      },
    },
  ],
  7: [
    {
      file: 'slide-07-lis-lab.jpg',
      title: { nl: 'LIS Laboresultaten (ORU^R01)', en: 'LIS Lab Results (ORU^R01)' },
      caption: {
        nl: 'Gevalideerd labo-rapport met verhoogd Troponine en verzending naar EPD via HL7 ORU^R01.',
        en: 'Validated lab panel showing elevated Troponin and HL7 ORU^R01 dispatch to EMR.',
      },
    },
  ],
  9: [
    {
      file: 'slide-09-bedregie.jpg',
      title: { nl: 'Afdelingsbord & ADT^A02', en: 'Ward Bed Board & ADT^A02' },
      caption: {
        nl: 'Verpleegafdeling Cardiologie: bedreservering na transfer van OK via HL7 ADT^A02.',
        en: 'Cardiology ward bed management showing OR transfer via HL7 ADT^A02.',
      },
    },
  ],
  10: [
    {
      file: 'slide-10-patient-media.jpg',
      title: { nl: 'Patiëntenportaal (DICOMweb)', en: 'Patient Portal (DICOMweb)' },
      caption: {
        nl: 'RX, OK-video en hartechografie rechtstreeks raadpleegbaar in de patiëntenapp.',
        en: 'X-ray, surgery video, and cardiac echo accessible directly inside the patient app.',
      },
    },
  ],
  11: [
    {
      file: 'slide-11-mri-booking.jpg',
      title: { nl: 'Mobiele MRI-boeking & Screening', en: 'Mobile MRI Booking & Screening' },
      caption: {
        nl: 'Pre-MRI vragenlijst in de app met metaal-screening (FHIR Appointment).',
        en: 'Pre-MRI safety questionnaire inside the mobile booking flow (FHIR Appointment).',
      },
    },
  ],
  12: [
    {
      file: 'slide-12-mobile-checkin.jpg',
      title: { nl: 'Mobiele Check-In Route 214', en: 'Mobile Check-In Route 214' },
      caption: {
        nl: 'Queue-skip aanmelding stuurt patiënt rechtstreeks naar wachtruimte Radiologie.',
        en: 'Queue-skip mobile arrival directs the patient straight to Radiology waiting room.',
      },
    },
  ],
  13: [
    {
      file: 'slide-13-mri-alert.jpg',
      title: { nl: 'RIS MRI Safety Pop-up', en: 'RIS MRI Safety Alert' },
      caption: {
        nl: 'Kritische waarschuwing voor metaalsplinter voorkomt 3T-MRI en stelt CT-wissel voor.',
        en: 'Critical metallic splinter alert blocks 3T MRI and proposes switching to Knee CT.',
      },
    },
  ],
  14: [
    {
      file: 'slide-14-ct-console.jpg',
      title: { nl: 'CT Console & C-MOVE Prefetch', en: 'CT Console & C-MOVE Prefetch' },
      caption: {
        nl: 'CT Knie planning (120 kV, 200 mAs) met C-MOVE prefetch van voorgaande studies.',
        en: 'Knee CT scout planning (120 kV, 200 mAs) with prior study prefetch via C-MOVE.',
      },
    },
  ],
  15: [
    {
      file: 'slide-15-berichtenbus.jpg',
      title: { nl: 'Integratie-engine Overzicht', en: 'Integration Engine Timeline' },
      caption: {
        nl: 'End-to-end tijdlijn van alle HL7v2-, DICOM-, XDS- en FHIR-berichten.',
        en: 'End-to-end message timeline spanning HL7v2, DICOM, XDS.b, and FHIR.',
      },
    },
  ],
};

export function hasSlideAid(step: number): boolean {
  return (SLIDE_AIDS[step]?.length ?? 0) > 0;
}

function slideUrl(file: string): string {
  return `${import.meta.env.BASE_URL}slides/${file}`;
}

export const SlideAidCorner: React.FC<{ step: number; lang: Language }> = ({ step, lang }) => {
  const slides = SLIDE_AIDS[step];
  const [activeIdx, setActiveIdx] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setOpen(false);
  }, [step]);

  useEffect(() => {
    if (!open || !slides || slides.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(false);
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setActiveIdx((i) => (i + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setActiveIdx((i) => (i - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, slides]);

  if (!slides || slides.length === 0) return null;

  const current = slides[activeIdx] ?? slides[0];

  return (
    <figure className="rounded-xl border border-slate-700 bg-slate-950/60 p-2.5 flex items-center gap-3">
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={current.title[lang]}
          >
            <div
              className="keep-dark relative w-full max-w-5xl rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-2xl pop-in cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900">
                <div className="flex items-center gap-2 min-w-0">
                  <Presentation className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-sm font-bold text-white truncate">
                    {current.title[lang]}
                  </span>
                  {slides.length > 1 && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                      {activeIdx + 1} / {slides.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-slate-800 hover:bg-slate-700 p-1.5 text-white cursor-pointer"
                  aria-label={lang === 'nl' ? 'Sluiten' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative bg-black flex items-center justify-center">
                <img
                  src={slideUrl(current.file)}
                  alt={current.title[lang]}
                  className="w-full max-h-[75vh] object-contain block"
                />
                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((i) => (i - 1 + slides.length) % slides.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 hover:bg-black/90 border border-slate-600 p-2 text-white cursor-pointer"
                      aria-label={lang === 'nl' ? 'Vorige slide' : 'Previous slide'}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((i) => (i + 1) % slides.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/70 hover:bg-black/90 border border-slate-600 p-2 text-white cursor-pointer"
                      aria-label={lang === 'nl' ? 'Volgende slide' : 'Next slide'}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                <p className="text-xs text-slate-300">{current.caption[lang]}</p>
                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.file}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className={`w-14 h-9 rounded overflow-hidden border-2 transition-all cursor-pointer ${
                          idx === activeIdx
                            ? 'border-sky-400 opacity-100'
                            : 'border-slate-700 opacity-55 hover:opacity-90'
                        }`}
                        title={s.title[lang]}
                      >
                        <img
                          src={slideUrl(s.file)}
                          alt={s.title[lang]}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="relative shrink-0 w-28 h-20 sm:w-36 sm:h-24 rounded-lg overflow-hidden bg-slate-900 border border-slate-700">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full h-full cursor-zoom-in group relative block"
          aria-label={lang === 'nl' ? 'Open slide op volledig scherm' : 'Open slide fullscreen'}
        >
          <img
            src={slideUrl(current.file)}
            alt={current.title[lang]}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          <span className="keep-dark absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 text-white flex items-center gap-0.5 text-[9px] font-mono">
            <Maximize2 className="w-2.5 h-2.5" />
          </span>
        </button>
      </div>

      <figcaption className="min-w-0 flex-1 text-[11.5px] text-slate-300 leading-snug space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-slate-400">
            <Presentation className="w-3 h-3" />
            {lang === 'nl' ? 'Demo Slide Aid' : 'Demo Slide Aid'}
          </span>
          {slides.length > 1 && (
            <span className="text-[10px] font-mono text-slate-400">
              {activeIdx + 1}/{slides.length}
            </span>
          )}
        </div>
        <div className="font-semibold text-white truncate">{current.title[lang]}</div>
        <div className="text-[11px] text-slate-400 line-clamp-2">{current.caption[lang]}</div>

        {slides.length > 1 && (
          <div className="flex items-center gap-1 pt-0.5 flex-wrap">
            {slides.map((s, idx) => (
              <button
                key={s.file}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                  idx === activeIdx
                    ? 'btn-primary-contrast bg-white border-white text-slate-950 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
                title={s.title[lang]}
              >
                #{idx + 1}
              </button>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
};
