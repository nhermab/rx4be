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

---

## Hospital systems & devices (UI screens and equipment)

Images of the screens and machines a user meets on the journey: HIS, RIS, PACS, modality
worklist, consoles. The app does not load them yet. Generate them first, then they can be wired in
as the background of each step's workspace or as a "this is what it looks like in real life" pop-up.

**Tips for UI images**
- Image generators garble small text. Ask for **large, few labels** and accept that small text
  will be placeholder text. The app can lay real labels over the image if needed.
- No real vendor names or logos (Agfa, Epic, Siemens, GE, Philips, nexuzhealth…). Every prompt
  uses made-up product names, so the images can't be mistaken for real software.
- Patient data must look fake: the story patient is **"Jan Peeters"**, born 1978, and every ID is
  obviously fictional (`PID 000-TEST-042`).

**UI style suffix (append to every screen prompt):**
> flat realistic enterprise software screenshot, 2020s hospital IT look, dense but readable layout, Dutch-language labels, fictional product name, fake patient data, no real brand logos, crisp UI, 16:9, no watermark

**Device style suffix (append to every device prompt):**
> realistic product photography in a Belgian hospital room, soft clinical lighting, slightly worn equipment, fictional brand label, no real logos, no people's faces in focus, 3:2, no watermark

### Screens (by step)

| File | Step | Prompt (add the UI style suffix) |
|---|---|---|
| `ui-01-his-registration.webp` | 1 · Registration | Hospital information system (HIS) patient registration screen named "ZiekenhuisPortaal", left sidebar menu, form with patient name Jan Peeters, national number field, address, health insurer field, a green "eID gelezen ✓" badge, a "Therapeutische relatie" status light, and a big blue "Opnemen" button; a small HL7 message log panel at the bottom showing "ADT^A04 verzonden" |
| `ui-02-eid-reader-popup.webp` | 1 · Registration | Windows-style dialog box "eID-kaart gelezen" floating over a grey HIS screen, showing a blurred Belgian identity card thumbnail, chip icon, fields name / birth date / national number (filled with fake data), buttons "Overnemen" and "Annuleren" |
| `ui-02-order-entry.webp` | 2 · Consult | Electronic order entry screen ("Aanvraag Medische Beeldvorming") in a doctor's EPR: exam dropdown set to "RX Orbita / schedel", clinical question text box mentioning a metal splinter in the right eye, priority toggle "Dringend", a red allergy / implant warning strip, and a "Aanvraag versturen" button; status bar shows "ORM^O01 → RIS" |
| `ui-02-companion-app.webp` | 2 · Consult | Smartphone screen of a clinical photo app ("ClinicCam"): patient barcode scanned at top, camera viewfinder with a blurred eye photo, chips for "Oog rechts" and "Oogheelkunde", an upload progress bar labelled "STOW-RS naar PACS 87%" |
| `ui-03-dicom-config.webp` | 3 · RX challenge | Service/engineering screen of an X-ray console's DICOM network settings: table of remote nodes with columns AE Title, IP address, Port, Status; one row "WORKLIST / 10.0.12.5 / 104" with a red "Association rejected" status, a "Verify (C-ECHO)" button, a yellow warning banner, technician-mode padlock icon |
| `ui-04-modality-worklist.webp` | 4 · RX acquisition | X-ray acquisition console modality worklist: dark UI, table of scheduled patients (time, name, accession number, exam, room), the row "Jan Peeters · RX Orbita" highlighted in cyan, filter chips "Vandaag" and "RX Zaal 2", a large "Start onderzoek" button, refresh icon labelled "C-FIND" |
| `ui-04-acquisition-console.webp` | 4 · RX acquisition | X-ray acquisition screen after exposure: large greyscale skull X-ray preview with a small bright metallic dot near the right orbit, side panel with exposure values (kV, mAs), thumbnails strip, buttons "Accepteren" and "Herhalen", status "C-STORE → PACS ✓" |
| `ui-05-ris-reading.webp` | 5 · Radiologist | Radiologist workstation with two monitors: left a RIS reading worklist ("RadioLijst") with priority flags and one urgent red row, right a PACS diagnostic viewer with a skull X-ray, measurement tool, window/level slider; bottom a dictation panel with speech-to-text report draft and a "Valideren & verzenden" button |
| `ui-05-ehealth-hub.webp` | 5 · Report | Admin dashboard of a regional health-data hub ("Regionale Gezondheidskluis"): list of published documents for a patient with type icons (radiology report, image link), timestamps, a green "Gepubliceerd" badge, an access-log panel showing which doctors opened the record |
| `ui-06-ed-tracking-board.webp` | 6 · ER | Emergency department tracking board on a wall TV: grid of beds with patient initials, triage colour bars (red/orange/yellow/green), waiting-time counters, icons for pending lab, ECG and imaging, one bed flashing "Elders gekend: beelden beschikbaar via hub" |
| `ui-07-lis-results.webp` | 7 · Lab | Laboratory information system result screen: table of blood values (troponin, CRP, haemoglobin, potassium…) with reference ranges, two values highlighted in red with up arrows, a sparkline trend for troponin, a "Gevalideerd door labo" stamp |
| `ui-07-ecg-cart-screen.webp` | 7 · ECG | Display of a 12-lead ECG cart: classic pink grid with 12 traces, automatic interpretation text at the top, heart rate 112, buttons "Afdrukken" and "Verzenden naar EPD", small barcode of the patient wristband |
| `ui-08-or-integration.webp` | 8 · Digital OR | Large touchscreen of an operating-room integration system ("OK-Regie"): video routing matrix with source tiles (endoscope, room camera, ultrasound, PACS) and destination tiles (main screen, recorder, teaching stream), arrows connecting them, a red "REC" indicator, an "Archiveren naar PACS" button, sterile-blue theme |
| `ui-09-bed-management.webp` | 9 · Ward | Nursing ward bed-management screen: floor plan of a cardiology ward with coloured beds, one bed with the patient's initials and a "transfer" arrow (ADT^A02), task list on the right (medication rounds, vital signs), a "Ontslag voorbereiden" button |
| `ui-10-patient-app-media.webp` | 10 · mynexuzhealth | Smartphone screen of a fictional patient portal app ("MijnZorgApp"): tabs Documenten / Beelden / Afspraken, a gallery of thumbnails (X-ray skull, surgery video with play button and duration 01:42:07), friendly pastel design, a "Delen met huisarts" button |
| `ui-11-fhir-booking.webp` | 11 · Booking | Same fictional patient app, appointment booking flow: calendar with only one free slot months away highlighted, exam card "MRI knie", safety questionnaire with toggles ("Metaal in het lichaam?" etc.), "Bevestig afspraak" button |
| `ui-12-mobile-checkin.webp` | 12 · Check-in | Same fictional patient app, check-in screen: big green tick "U bent aangemeld", route number "Route 214" in large type, a mini map with a walking route through the hospital, a queue-skip badge |
| `ui-13-ris-safety-alert.webp` | 13 · Safety catch | RIS scheduling screen with a large red modal alert "MRI-CONTRA-INDICATIE: metaalsplinter in oog (verslag 17/12)", a link to the earlier radiology report, buttons "Onderzoek wijzigen naar CT" (primary) and "Negeren" (greyed out with a warning icon), the MRI appointment struck through behind the modal |
| `ui-14-ct-console.webp` | 14 · CT | CT scanner console: worklist on the left with an amber "worklist niet gesynchroniseerd" banner, scan-planning view with a knee scout image and a blue scan range box, a "Prior studies" panel with a loading spinner labelled "C-MOVE", a big green "Start scan" button |
| `ui-15-traceability.webp` | 15 · Recap | Integration-engine monitoring dashboard ("BerichtenBus"): timeline of every message in the journey (ADT, ORM, ORU, DICOM C-STORE, FHIR, XDS) as coloured dots on swimlanes per system (HIS, RIS, PACS, LIS, Hub, App), all ticks green except one amber retry, total "47 berichten · 0 fouten" |

### Devices and rooms

| File | Where | Prompt (add the device style suffix) |
|---|---|---|
| `dev-eid-reader.webp` | 1 · Registration | A registration desk with a USB eID card reader with a Belgian identity card half inserted, a keyboard, a ticket printer and a monitor turned slightly away |
| `dev-xray-room.webp` | 3–4 · RX | A digital X-ray room: ceiling-mounted tube on rails, wall bucky stand, patient table, lead-glass control window with the acquisition console visible behind it, yellow radiation warning lamp lit |
| `dev-reading-room.webp` | 5 · Radiologist | A dark radiology reading room: desk with two tall diagnostic grey-scale monitors and one colour RIS monitor, a dictation microphone, a speech mic headset, dim blue ambient light |
| `dev-ecg-cart.webp` | 7 · ECG | A mobile 12-lead ECG cart next to a hospital bed with coiled coloured lead wires, a box of electrodes and a printed ECG strip hanging from the printer |
| `dev-echo-machine.webp` | 7 · Echo | A cardiac ultrasound machine on wheels with a big monitor showing a heart four-chamber view, a probe in its holder, gel bottle, keyboard with trackball |
| `dev-digital-or.webp` | 8 · Digital OR | A modern hybrid operating room: ceiling booms with large surgical displays, a wall-mounted integration touchscreen, cameras in the surgical light, cables neatly routed, empty and spotless before surgery |
| `dev-mri-room.webp` | 13 · Safety catch | An MRI scanner room seen from the doorway, red "MAGNEET ALTIJD AAN" warning sign, a metal detector gate at the door, a magnetic-safe wheelchair parked outside the line marked on the floor |
| `dev-ct-room.webp` | 14 · CT | A CT scanner room: gantry with the patient table extended, laser positioning lines visible, knee positioning cushion on the table, control room window in the background |
