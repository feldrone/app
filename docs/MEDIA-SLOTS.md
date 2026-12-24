# FEL DRONE — Media Slots — V10 / V11

> Business website — truthful media inventory. No invented assets, no stock "cheese", drone-only.
>
> **V11 note — alternative text.** The photographs and their crop URLs still come
> from `src/lib/images.ts` (one place, `docs/IMAGES.md`). Their **alt text is now
> translated**: each dictionary carries `media.*` (FR `content.fr.ts`, EN
> `content.en.ts`, AR `content.ar.ts`) and the components render the dictionary
> value, so screen-reader copy follows the interface language. When a slot is
> replaced, update the alt text in all three dictionaries (and keep the French
> line in `src/lib/images.ts` as the reference/fallback).

## Rule
- Every aviation visual must show real professional UAVs, operators or workshops — never manned aircraft, cockpits, airports, military hardware.
- Unknown or unverified media is **not published** (C2): the specimen, and the
  whole section when no specimen has media, stays off the page, and the
  navigation entries pointing at it are filtered out by `src/data/sections.ts`.
  Nothing is faked and nothing is marked pending.
- Every photograph carries the discreet caption `Photo d'illustration` / `Illustrative photo` /
  `صورة توضيحية` (C7, `src/components/IllustrationTag.tsx`) — no stock frame is presented as our own work
- Alt text states what the frame shows: no sensor, output or deliverable the photograph does not contain
- Demonstration specimens, when supplied, must carry **"Exemple de démonstration — non issu d'une mission client"**

## Slots

### Hero
- **Current:** Pexels 28467369 — drone operator in camouflage, standing in a wind farm
- **Slot:** `heroImage` in `src/lib/images.ts`
- **Status:** Verified drone photography, but ⚠ camouflage reads military against the
  content policy below — an open question for the owner, with three verified civilian
  replacements named in `docs/IMAGES.md`
- **Alt:** Opérateur de drone en tenue camouflage, debout dans un parc éolien

### Expertise / Control
- **Current:** Pexels 8981852 — mains tenant radiocommande
- **Slot:** `controlImage`
- **Status:** Verified
- **Note:** La station de contrôle avant chaque mission

### Safety / Pre-flight
- **Current:** Pexels 34585109 — top view of a drone and controller laid out on a table outdoors
- **Slot:** `safetyImage`
- **Status:** Verified
- **Caption:** Contrôle pré-vol au sol : le geste le plus important est celui qui précède le décollage.

### Services (7 poles)
| Service | Image key | Pexels ID | Alt | Status |
|---------|-----------|-----------|-----|--------|
| Topographie & photogrammétrie | `topographie` | 1087180 | Gros plan d’un drone en vol en extérieur | Verified — the frame is a drone in flight, not a survey output |
| Suivi & inspection de chantier | `inspection` | 6165166 | Drone en vol chantier urbain | Verified |
| Maintenance & diagnostic drone | `maintenance` | 32208773 | Technicien réparant drone à l'établi | Verified |
| Thermographie | `thermographie` | 3823555 | Drone équipé d’une caméra infrarouge en vol au-dessus d’une zone arborée | Verified — replaced 442150, which was a server rack, not a drone |
| Agriculture | `agriculture` | 34182367 | Drone de traitement en vol au-dessus d’une parcelle, montagnes en arrière-plan | Verified — the frame is a spraying drone; no NDVI is claimed |
| Vente | `vente` | 9182739 | Drone et radiocommande en lumière rasante | Verified |
| Location | `location` | 37288723 | Drone en configuration décollage champ | Verified |

### Demonstration (V10)
- **Slots:** Orthophoto, MNT, NDVI, Rapport
- **Each:** rendered only when a real sample exists — `items[].media = { src, alt }`;
  with `media: null` (today, all four) the section is not rendered
- **Disclaimer required:** "Exemple de démonstration — non issu d'une mission client"
- **Status:** no sample supplied yet — section withheld; no client mission claimed

### Equipment
- **Slots:** Atelier photos, fiches techniques vérifiées, certificats
- **Status:** no verified specification yet — every row is `null`, section withheld
- **Rule:** Never invent drone models, sensors, flight times, accuracy, payloads, certifications

### Projects
- **Current:** "Premières réalisations à venir"
- **Rule:** No client names, no results, no testimonials without verifiable base
- **Media:** none yet — will be fed only with real, authorised missions

### Brand
- **Mark:** V10 FLIGHT ARC — FD + flight arc — generated via `scripts/brand-gen.mjs`
- **Files:** `public/brand/fel-drone-*.svg`, `public/favicon.svg`
- **Check:** `npm run brand:check` gates build

Sensor availability for two slots is an owner input, not a media decision:
`THERMAL_SENSOR` and `MULTISPECTRAL_SENSOR` are empty, so thermography and
agriculture stay published with no sensor claim — see README, "Launch blockers".

## Inventory Update Process
1. Replace URL builder in `src/lib/images.ts` only (single source)
2. Update alt text truthfully
3. Keep drone-only rule — verify on Pexels page that image shows real UAV/operator/workshop
4. If local hosting later, change `pexels()` helper to local path, keep same `Img` type
5. Never use manned aviation, toy drones, renders, sci-fi

## Licensing
- All current photos hotlinked from Pexels CDN under Pexels License (free commercial, no attribution required)
- See `docs/IMAGES.md` for full V8 inventory, licensing notes
- V10 adds 3 new slots (topographie, thermographie, agriculture) — same license
