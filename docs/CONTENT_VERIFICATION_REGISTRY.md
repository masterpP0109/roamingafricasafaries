# Content Verification Registry & Sources Consulted

## 1. Authoritative Primary Sources Consulted

- **Local Operator Fact Sheets Inspected Directly** (`public/images/Experiences/`):
  - `Helicopter-Flights-Fact-Sheet-2024_page-0011.jpg` (Shearwater — Flight of Angels, Bell helicopters, min 2 pax, child < 3 free, Gov fees separate)
  - `Chobe-Day-Trip-Fact-Sheet-2024_page-0012.jpg` (Shearwater — 07:00 departure, ~10 hrs, min age 4, Kazungula border passport mandatory)
  - `White-Water-Rafting-Fact-Sheet-2024_page-0014.jpg` (Shearwater — 07:00–15:00, min age 15, steep gorge hike, National Parks fee separate)
  - `Bungee-Fact-Sheet-2024_page-0001.jpg` (Shearwater — 111m Vic Falls Bridge, 09:00–16:30, min age 14, 40–120 kg, passport Bridge Pass)
  - `Bridge-Swing-Fact-Sheet-2024_page-0002.jpg` (Shearwater — 09:00–16:30, min age 14, 40–180 kg)
  - `Bridge-Slide-Fact-Sheet-2024_page-0003.jpg` (Shearwater — 09:00–16:30, min age 8 tandem, 40–140 kg)
  - `JetBoat-Fact-Sheet-2024_page-0004.jpg` (Shearwater — 2.5 hrs total, min age 12, min 2 / max 12 pax)
  - `Guided-Tour-Of-The-Falls-Fact-Sheet-2024_page-0005.jpg` (Shearwater — 2 hrs, all ages, rainforest ponchos, Parks gate fee tiered)
  - `River-Cruise-Fact-Sheet-2024_page-0006.jpg` (Shearwater — Morning/Lunch/Sunset cruises, 2 hrs, all ages)
  - `Game-Drive-Fact-Sheet-2024_page-0013.jpg` (Shearwater — Zambezi NP 3 hrs, min age 4)
  - `Simunye-Spirit-Of-Africa-Fact-Sheet-2024_page-0007.jpg` (Simunye — Elephant's Walk 195-seat open-air theatre, 19:30 check-in, 20:00–21:00)
- **Official Accommodation & Tourism References**:
  - The Victoria Falls Hotel (`https://www.victoriafallshotel.com/`)
  - The Palm River Hotel (`https://www.palmriverhotel.com/`)
  - Ilala Lodge Hotel (`https://www.ilalalodge.com/`)
  - Victoria Falls Safari Collection & Lokuthula Lodges (`https://victoria-falls-safari-collection.com/`)
  - Batonka Guest Lodge (`https://www.batonkaguestlodge.com/`)
  - Pioneers Victoria Falls (`https://pioneersvictoriafalls.com/`)
  - African Sun Hotels / Elephant Hills Resort (`https://africansun.com/`)
  - Cresta Hotels / Cresta Sprayview (`https://www.crestahotels.com/`)
  - Rainbow Tourism Group / Victoria Falls Rainbow Hotel (`https://rtgafrica.com/`)
  - Shearwater Explorers Village (`https://www.shearwatervictoriafalls.com/`)
  - Zimbabwe Tourism Authority (`https://zimbabwetourism.net/`), ZimParks (`https://www.zimparks.org.zw/`), UNESCO (`https://whc.unesco.org/en/list/509`), Botswana Tourism (`https://botswanatourism.co.bw/`), We Are Victoria Falls (`https://wearevictoriafalls.com/`)

---

## 2. Items Marked `NEEDS_OPERATOR_CONFIRMATION` (No Fabricated Prices Published)

- **Experiences without confirmed Roaming Africa retail rates** (`priceCents: null`, displayed as "Tailored on request"):
  - `bungee-jump`, `simunye-theatre-show`, `batoka-flying-fox`, `rainforest-canopy-tour`, `zambezi-tiger-fishing`, `cultural-village-tour`, `rhino-tracking-safari`, `quad-biking-adventure`, `victoria-falls-craft-markets`.

### Excluded / Archived Experiences
- **Canoe Tours (`upper-zambezi-canoe-safari`)**: Removed from all customer-facing catalogues, filters, APIs, gallery captions, and seed records per business direction. Any pre-existing historical database records are archived non-destructively (`status: ARCHIVED`) while preserving past bookings and financial history.
- **Sanctuary & Birding Experiences requiring current operator contract verification**:
  - `cheetah-walk`, `lion-walk`, `bird-watching` (note: retail baseline preserved from existing seeded catalogue; supplier contract & current 2026/2027 net/rack confirmation flagged in Admin CMS).
- **Accommodations**: All 12 properties display transparent "Quoted per travel dates" messaging rather than invented nightly prices; `n1-hotel-campsite` carries `NEEDS_OPERATOR_CONFIRMATION` until direct hotel rate sheet confirmation is logged.
- **Note on Existing 17 Experiences vs Shearwater Rack Rates**: Existing published USD retail rates in `prisma/seed.ts` (e.g., $210 Helicopter, $210 Rafting, $70 Sunset Cruise, $210 Chobe) were **preserved untouched** as Roaming Africa's business-set package/retail prices (often bundling transfers/markups compared to base operator sheet rates). Finance/Editors can adjust any rate via `/admin` → Experiences.
