# Image Asset Audit & Missing Photography Report

## 1. Security Finding — Stray Non-Image Files in `public/images/accomodation/`

During inspection of `public/images/`, the following **non-image / executable / internal office files** were discovered inside `public/images/accomodation/`:

1. `public/images/accomodation/Sharewater Village/starndard Charlet/SteamSetup.exe` (**Executable file!**)
2. `public/images/accomodation/Cresta/Starndadrd Double/MMS_Expanded_Marketing_Strategy_2027.pptx`
3. `public/images/accomodation/Cresta/Starndadrd Double/Mosi_Media_Solutions_Marketing_Strategy_Monday.pptx`
4. `public/images/accomodation/Cresta/Starndadrd Double/Nhanelo_Internal_Delivery_and_Results_Playbook.docx`
5. `public/images/accomodation/Cresta/Starndadrd Double/Nhanelo_Internal_Marketing_Operating_System.pptx`
6. `public/images/accomodation/Cresta/Starndadrd Double/Nhanelo_Marketing_Operations_Tracker.xlsx`
7. `public/images/accomodation/Cresta/Starndard Twin Room/converted-files.zip`
8. `public/images/accomodation/N1/Starndard Double Room/0b4428dd,4a5cece8,8bfb0049.zip`
9. `public/images/accomodation/N1/Starndard Double Room/compressed.zip`
10. `public/images/accomodation/RainbowHotel/Starndard Twin/compressed.zip`

**Mitigation Applied**: `proxy.ts` blocks all requests under `/images/` that do not end in `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`, `.svg`, `.mp4`, or `.pdf` with **HTTP 404 Not Found**, and none of these files are referenced anywhere in the codebase.  
**Recommended Action**: Move or delete these 10 files from `public/images/` before public production deployment so internal documents and archives never exist in the static asset directory.

---

## 2. Verified Image-to-Catalogue Mapping Summary

- **Official Brand Logo**: `public/images/logo/roamingAfricaLogo.jpeg` (inspected directly; sunset amber/orange Africa silhouette, obsidian black paw print & wordmark on warm ivory `#FAF6EE`).
- **12 Victoria Falls Accommodations & Distinct Rooms** (`lib/accommodation-catalog.ts`):
  - `the-victoria-falls-hotel`: `Victoria Falls Hotel/` + `Stables Signature Wing Rooms/` + `Deluxe/`
  - `palm-river-hotel`: `The Palm/Deluxe Siute/` + `Executive Suite/` + `Romantic Suite/`
  - `ilala-lodge-hotel`: `ilalaLodge/` + `Classic/` + `classic Suite/`
  - `victoria-falls-safari-lodge`: `Victoria Falls Safari Lodge/` + `suites/`
  - `batonka-guest-lodge`: `Batonka/` + `poolviewRooms/` + `Flame lily wing/`
  - `pioneers-victoria-falls`: `pioneers/` + `King Rooms/` + `Family Rooms/`
  - `elephant-hills-resort`: `Elephant Hills/` + `Starndard Room/` + `Executive suite/`
  - `lokuthula-lodges`: `lokuthula/`
  - `cresta-sprayview-hotel`: `Cresta/` + `Starndadrd Double/` + `Starndard Twin Room/`
  - `victoria-falls-rainbow-hotel`: `RainbowHotel/` + `starndard Double/` + `Starndard Twin/compressed/`
  - `shearwater-explorers-village`: `Sharewater Village/` + `starndard Charlet/` + `Deluxe Sharlet/`
  - `n1-hotel-campsite`: `N1/` + `Starndard Double Room/` + `Deluxe Double Room/`
- **26 Verified Experiences** (`lib/media-catalog.ts` & `lib/extra-experiences-catalog.ts`): 17 published priced experiences + 9 additional operator-verified experiences (`priceCents: null`, "Tailored on request"), mapped directly to verified experience photographs under `public/images/Experiences/` (excluding operator PDF/JPG fact-sheet documents from photo galleries). Canoe Tours (`upper-zambezi-canoe-safari`) have been completely removed from the public catalogue and archived non-destructively.
- **13 Verified Root Photographs** (`public/images/*.jpg`): All 13 designated homepage, Day-in-the-Wild, pillar, destination, experience, and Open Graph (`og-roaming-africa-v1.jpg`) assets visually verified and wired to their exact sections.
- **46 Gallery Items** (`lib/media-catalog.ts`, including 20 curated, watermark-free photos from `public/images/gallery/`): Curated across `Victoria Falls`, `Wildlife & Safaris`, `Accommodation`, `Adventure Activities`, `Cultural Experiences`, `Landscapes & Nature`, `Zambezi River Experiences`, `Botswana`, and `Zimbabwe`.

---

## 3. Remaining Photography & Licensing Items

1. **Operator / Property Commercial Usage Confirmation**: Many hotel and Shearwater activity photos in `public/images/accomodation/` and `public/images/Experiences/` are operator promotional assets; confirm written agency distribution permission with each partner property/operator.
2. **Watermarked / Copyrighted Field Photos Excluded**: `WhatsApp Image 2026-12-01 at 19.53.35.jpeg`, `19.53.36.jpeg`, `19.53.37.jpeg`, and `19.53.39.jpeg` carry visible `© Jean-Christophe Damond` watermark stamps and were intentionally omitted from the public gallery. Duplicate WhatsApp copies (`19.50.22 (1).jpeg` vs `19.50.21 (1).jpeg` etc.) were also deduplicated.
3. **Unintegrated Gallery WhatsApp Videos & Remaining Snapshots**: 12 `.mp4` videos (`WhatsApp Video 2026-12-01 at 18.48.*.mp4` / `18.49.*.mp4`) and remaining raw WhatsApp `.jpeg` snapshots remain in `public/images/gallery/` and can be reviewed/published individually via `/admin` → Gallery.
4. **Canoe Tours Directory**: `public/images/Experiences/Upper Zambezi Guided Canoe Safari/` has been removed; ensure no promotional canoe assets are re-uploaded unless business re-authorizes the product.
4. **Staff / Guide Portraits**: Zero verified guide portrait photos exist locally; `/our-guides` uses an editorial desk layout until staff portraits are uploaded via CMS.
5. **Single-Photo Experiences**: `batoka-flying-fox`, `rainforest-canopy-tour`, and `quad-biking-adventure` currently have 1 clean photograph each (additional gallery angles recommended from Wild Horizons / local operator partners).
6. **Spa Treatments Folder**: `public/images/Experiences/Spa Treatments/` contains 7 PNG screenshots + 1 PDF treatment menu (`Vic Falls Safari Spa`). A dedicated Spa page/experience was not invented until Roaming Africa confirms whether spa packages are sold directly.
