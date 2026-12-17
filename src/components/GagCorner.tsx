import React, { useState } from 'react';
import { Laugh } from 'lucide-react';
import type { Language, LocalizedText } from '../types/journey';
import { useOptionalImage } from './visuals/useOptionalImage';
import { GagPopup } from './GagPopup';

interface Gag {
  /** File name expected in /public/gags (see IMAGE_PROMPTS.md). */
  file: string;
  /** Emoji scene shown until the generated image is dropped in. */
  emoji: string[];
  caption: LocalizedText;
}

export const GAGS: Record<number, Gag> = {
  1: {
    file: 'gag-01-waiting-ticket.webp',
    emoji: ['🎫', '🧍‍♂️', '🪵', '😵'],
    caption: {
      nl: 'Wachtnummer 847. Nu aan de beurt: 12. De plank onder zijn arm heeft geen afspraak.',
      en: 'Ticket 847. Now serving: 12. The plank under his arm does not have an appointment.',
    },
  },
  2: {
    file: 'gag-02-doctor-parking.webp',
    emoji: ['🏎️', '🅿️', '🅿️', '🅿️'],
    caption: {
      nl: 'Ondertussen op de parking: de oogarts staat netjes op drie plaatsen tegelijk.',
      en: 'Meanwhile in the car park: the ophthalmologist, neatly parked across three spaces.',
    },
  },
  3: {
    file: 'gag-03-wrench-xray.webp',
    emoji: ['🔧', '☢️', '😤', '💥'],
    caption: {
      nl: 'Biotechniek-protocol stap 1: "Heb je al geprobeerd het uit en weer aan te zetten?"',
      en: 'Biomedical engineering protocol, step 1: "Have you tried turning it off and on again?"',
    },
  },
  4: {
    file: 'gag-04-lead-knight.webp',
    emoji: ['🛡️', '⚔️', '🦺', '☢️'],
    caption: {
      nl: 'De radiologisch laborant, klaar voor de strijd in 14 kg loodschort.',
      en: 'The radiographer, battle-ready in a 14 kg lead apron.',
    },
  },
  5: {
    file: 'gag-05-dark-reading-room.webp',
    emoji: ['🖥️', '🖥️', '🧛', '☕', '☕', '☕'],
    caption: {
      nl: 'De radiologe heeft sinds 2019 geen daglicht meer gezien. Koffie nr. 14.',
      en: 'The radiologist has not seen daylight since 2019. Coffee no. 14.',
    },
  },
  6: {
    file: 'gag-06-skeleton-waiting.webp',
    emoji: ['💀', '🪑', '⏳', '📰'],
    caption: {
      nl: 'Spoedwachtzaal, triagecode groen. Hij was er eerst.',
      en: 'ER waiting room, triage code green. He was here first.',
    },
  },
  7: {
    file: 'gag-07-electrode-tree.webp',
    emoji: ['🎄', '🔌', '🔌', '😐'],
    caption: {
      nl: '12-lead ECG volgens de stagiair: 47 elektroden. Hij werkt nu ook als kerstboom.',
      en: '12-lead ECG, intern edition: 47 electrodes. He now doubles as a Christmas tree.',
    },
  },
  8: {
    file: 'gag-08-surgeon-streamer.webp',
    emoji: ['🎮', '🔪', '🔴', '👍'],
    caption: {
      nl: '"Vergeet niet te liken en subscriben, chat." - de chirurg, live vanuit OK 4.',
      en: '"Don\'t forget to like and subscribe, chat." - the surgeon, live from OR 4.',
    },
  },
  9: {
    file: 'gag-09-hospital-jelly.webp',
    emoji: ['🍮', '👀', '🥄', '😨'],
    caption: {
      nl: 'Ziekenhuisdessert van de dag. Het staart terug.',
      en: 'Hospital dessert of the day. It stares back.',
    },
  },
  10: {
    file: 'gag-10-christmas-dinner.webp',
    emoji: ['🎄', '📱', '🫀', '🤮'],
    caption: {
      nl: 'Kerstdiner: "Wacht, ik toon jullie even de video van mijn hartoperatie!"',
      en: 'Christmas dinner: "Wait, let me show you the video of my heart surgery!"',
    },
  },
  11: {
    file: 'gag-11-waitlist-2031.webp',
    emoji: ['📅', '🧲', '🕸️', '👴'],
    caption: {
      nl: 'Eerstvolgende vrije MRI-slot zonder mynexuzhealth: maart 2031.',
      en: 'Next free MRI slot without online booking: March 2031.',
    },
  },
  12: {
    file: 'gag-12-sprint-past-queue.webp',
    emoji: ['🏃‍♂️💨', '🧍', '🧍', '🧍', '😠'],
    caption: {
      nl: 'Online ingecheckt. De rij aan de hoofdbalie is er niet blij mee.',
      en: 'Checked in online. The main reception queue is not amused.',
    },
  },
  13: {
    file: 'gag-13-mri-wall-of-shame.webp',
    emoji: ['🧲', '🦽', '🔑', '🧯', '😳'],
    caption: {
      nl: 'De MRI Wall of Fame: rolstoel, sleutelbos, brandblusser, en bijna een oog.',
      en: 'The MRI Wall of Fame: wheelchair, keyring, fire extinguisher, and almost an eye.',
    },
  },
  14: {
    file: 'gag-14-ct-donut.webp',
    emoji: ['🍩', '🩻', '👨‍⚕️', '😋'],
    caption: {
      nl: 'CT-scanner. Ook bekend als "de grote donut". Niet opeten.',
      en: 'CT scanner. Also known as "the big donut". Do not eat.',
    },
  },
  15: {
    file: 'gag-15-safety-goggles.webp',
    emoji: ['🥽', '😎', '🪚', '✅'],
    caption: {
      nl: 'Epiloog: hij draagt nu een veiligheidsbril. Ook in de douche.',
      en: 'Epilogue: he wears safety goggles now. Even in the shower.',
    },
  },
};

export const GagCorner: React.FC<{ step: number; lang: Language }> = ({ step, lang }) => {
  const gag = GAGS[step];
  const image = useOptionalImage(gag?.file ?? 'none.webp');
  const [open, setOpen] = useState(false);
  if (!gag) return null;

  return (
    <figure className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-2.5 flex items-center gap-3">
      {open && image && (
        <GagPopup
          file={gag.file}
          title={lang === 'nl' ? 'Ondertussen…' : 'Meanwhile…'}
          caption={gag.caption[lang]}
          lang={lang}
          onClose={() => setOpen(false)}
        />
      )}
      <div className="shrink-0 w-28 h-20 sm:w-36 sm:h-24 rounded-lg overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center">
        {image ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full h-full cursor-zoom-in group"
            aria-label={lang === 'nl' ? 'Vergroot afbeelding' : 'Enlarge image'}
          >
            <img
              src={image}
              alt={gag.caption[lang]}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-0.5 text-2xl leading-none px-1" aria-hidden>
            {gag.emoji.map((e, i) => (
              <span key={i} style={{ transform: `rotate(${(i % 2 ? 1 : -1) * (6 + i * 3)}deg)` }}>
                {e}
              </span>
            ))}
          </div>
        )}
      </div>
      <figcaption className="text-[11.5px] text-slate-300 leading-snug">
        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-amber-300/90 mb-0.5">
          <Laugh className="w-3 h-3" />
          {lang === 'nl' ? 'Ondertussen…' : 'Meanwhile…'}
        </span>
        <span className="block">{gag.caption[lang]}</span>
        {!image && import.meta.env.DEV && (
          <span className="block mt-0.5 text-[9.5px] font-mono text-slate-600">public/gags/{gag.file}</span>
        )}
      </figcaption>
    </figure>
  );
};
