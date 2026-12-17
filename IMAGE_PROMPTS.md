# Image prompts for the simulator

The app draws every image itself (SVG), so it works without these files. If you generate
an image with one of the prompts below and save it in `public/gags/` under the file name
given, the app uses your image instead of the drawn version. No code changes needed.

- Format: `.webp` (or rename the file in code). PNG/JPG converted to WebP keeps the bundle small.
- Aspect ratios: **3:2** for the sideline gags, **3:2 landscape** for the lock screen and the eye photo.
- Keep the style consistent: add the **style suffix** to every gag prompt.

**Style suffix (append to every gag prompt):**
> Pixar-style 3D cartoon render, exaggerated expressions, soft cinematic lighting, Belgian hospital setting, clean background, humorous, no text, no logos, no watermark

---

## In-app images (replace a drawn visual)

### `doctor-car-wallpaper.webp`: Step 2, the doctor's phone lock screen
> Glossy smartphone wallpaper photo of an absurdly expensive bright red mid-engine supercar parked on the Belgian coast at golden hour, palm trees (unrealistically) lining a boulevard, low angle, wet reflective asphalt, dramatic orange sky, hyper-detailed automotive photography, no badges, no logos, no license plate text, no people. 3:2 landscape.

### `eye-agony.webp`: Step 2, the patient's eye photo in the Companion App
> Extreme macro close-up photograph of a man's right eye in absolute agony, caricatured: eyebrow knotted upward in pain, eye wide open and severely bloodshot, a small jagged shard of metal sticking out of the white of the eye beside the iris, tears streaming down a flushed sweaty cheek, forehead wrinkled, clinical ring-light reflection in the pupil, shot on a smartphone macro lens, slightly grainy, darkly comic medical illustration rather than real gore. 3:2 landscape.

*Tip: the app draws a camera viewfinder on top of this image, so leave some breathing room at the edges.*

---

## Sideline gags ("Meanwhile…" card under each step)

| File | Step | Prompt (add the style suffix) |
|---|---|---|
| `gag-01-waiting-ticket.webp` | 1 · Registration | A man holding one eye shut, a wooden plank still tucked under his arm, holding a paper queue ticket reading a huge number, staring at a hospital display showing a tiny number, endless queue behind him |
| `gag-02-doctor-parking.webp` | 2 · Consult | A shiny red supercar parked diagonally across three hospital parking spaces, a smug ophthalmologist in a white coat and sunglasses walking away twirling the car keys, a nurse on a bicycle staring in disbelief |
| `gag-03-wrench-xray.webp` | 3 · RX challenge | A determined biomedical engineer in overalls whacking a large hospital X-ray machine with an oversized wrench, sparks and a small puff of smoke, a radiographer hiding behind a lead screen |
| `gag-04-lead-knight.webp` | 4 · RX acquisition | A radiographer posing heroically like a medieval knight, wearing a heavy lead apron as armour, thyroid collar as a gorget, holding an X-ray cassette as a shield and a positioning sponge as a sword |
| `gag-05-dark-reading-room.webp` | 5 · Radiologist | A pale radiologist with vampire-like features in a pitch-dark reading room lit only by six glowing monitors showing skull X-rays, a tower of fourteen empty coffee cups, a cobweb on her chair |
| `gag-06-skeleton-waiting.webp` | 6 · ER | A skeleton sitting patiently in a plastic chair in an emergency department waiting room, holding a "triage: green" ticket, newspaper dated decades ago, cobwebs, other patients looking worried |
| `gag-07-electrode-tree.webp` | 7 · ECG | A patient lying on a hospital bed with dozens of ECG electrodes and tangled coloured wires all over his chest so he looks like a decorated Christmas tree, a proud intern holding even more electrodes, a tiny star on his head |
| `gag-08-surgeon-streamer.webp` | 8 · Digital OR | A cardiac surgeon in full scrubs and loupes wearing a gaming headset in a high-tech operating room, an RGB-lit ring light and a streaming overlay on the OR screens, scrub nurse facepalming |
| `gag-09-hospital-jelly.webp` | 9 · Ward | A hospital meal tray with a wobbly green jelly dessert that has googly eyes and is staring back at a horrified patient holding a spoon |
| `gag-10-christmas-dinner.webp` | 10 · mynexuzhealth | A Belgian family Christmas dinner, a cheerful man holding up his phone showing a bloody surgery video, the rest of the family turning green and pushing their plates away, Christmas tree in background |
| `gag-11-waitlist-2031.webp` | 11 · Booking | An elderly man with a very long white beard and cobwebs sitting in a waiting room under a wall calendar showing the year 2031, holding an appointment card for an MRI |
| `gag-12-sprint-past-queue.webp` | 12 · Check-in | A man sprinting triumphantly past a very long, very angry queue at a hospital main reception desk while waving his smartphone, motion lines, the queue shaking fists |
| `gag-13-mri-wall-of-shame.webp` | 13 · Safety catch | A large MRI scanner with a wheelchair, a ring of keys, a fire extinguisher, a floor polisher and a mop bucket all stuck to the front of the magnet, a radiographer with crossed arms and an embarrassed janitor |
| `gag-14-ct-donut.webp` | 14 · CT | A hospital CT scanner styled as a giant pink frosted donut with sprinkles, a radiographer holding a coffee and looking at it hungrily, a patient on the table looking confused |
| `gag-15-safety-goggles.webp` | 15 · Recap | The same man from the story, now happily doing woodwork in his garage wearing enormous safety goggles, a full face shield, a helmet and ear protection, a small "lesson learned" smile, a metal splinter in a frame on the wall like a trophy |

---

## Optional: for a slide deck / title slide

- **Title slide:** Pixar-style 3D poster of a Belgian handyman with an eye patch standing heroically in front of a hospital at night, glowing data cables (HL7, DICOM, FHIR) connecting the buildings like a subway map, cinematic, no text.
- **Act 6 MRI moment:** Comic-book style panel of a giant MRI magnet with a tiny metal splinter flying out of a cartoon patient's eye toward it, big "KABOOM" energy, the patient's cartoon head comically puffing into smoke, Looney Tunes slapstick, no blood, no text.
