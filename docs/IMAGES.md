# Image credits & licensing

All photography used on the FEL DRONE website is licensed stock imagery from
[Pexels](https://www.pexels.com) under the **[Pexels License](https://www.pexels.com/license/)**:
free for commercial use, no attribution required, modification (cropping /
color treatment) permitted. Images are served from the Pexels CDN with
server-side cropping and compression (see `src/lib/images.ts`).

If the company later prefers fully self-hosted assets, download the originals
from the page URLs below, optimize to WebP/AVIF and swap the URL builders in
`src/lib/images.ts` for local paths. Components never hard-code a URL.

## The three rules every image on this site follows (C7)

1. **No photograph is presented as our own work.** Every one of them carries a
   discreet caption — `Photo d'illustration` / `Illustrative photo` /
   `صورة توضيحية` — rendered by `src/components/IllustrationTag.tsx` from
   `dict.media.caption`. The tag overlays the plate's lower-start corner, so it
   costs no layout height and inherits the plate's language: square corners, one
   hairline border, existing tokens only. `tone="inverse"` is the variant for the
   dark safety band.
2. **The alt text says what the frame actually shows** — and nothing the frame
   does not contain. No sensor, no output, no deliverable, no "demonstration
   example". A visitor using a screen reader must get the same honest picture a
   sighted visitor gets. Alt text is localised per dictionary (`dict.media.*`);
   the French canonical strings live next to each photo in `src/lib/images.ts`.
3. **Content policy (binding):** every aviation image must show a real
   professional drone / UAV, its operators, payload or workshop — never manned
   aircraft, cockpits, airliners, airports or military hardware. The former
   cockpit (15673268) and light-aircraft inspection (11075016) photos were
   removed on audit because they made the site read as a manned-aviation
   company. When swapping imagery, keep to the Pexels License.

## Inventory

Every subject below was read off the photograph's own Pexels page (its
`Description` field) and re-verified on 2026-09-17 for C7. Photo IDs in
`src/lib/images.ts` are the single source of truth; this table mirrors them.

| Slot | Photo ID | What the photograph shows | Pexels page |
| --- | --- | --- | --- |
| Hero + `og:image` | 28467369 | A drone operator in camouflage standing in a wind farm ⚠ see below | [page](https://www.pexels.com/photo/drone-operator-in-wind-farm-landscapes-28467369/) |
| L'expertise (`control`) | 8981852 | Close-up of hands holding a drone controller with a smartphone attached, outdoors | [page](https://www.pexels.com/photo/close-up-shot-of-a-person-operating-a-drone-controller-8981852/) |
| Sécurité & normes (`safety`) | 34585109 | Top view of a drone and its controller laid out on a table outdoors, ready for flight | [page](https://www.pexels.com/photo/drone-and-controller-on-outdoor-table-setup-34585109/) |
| Topographie | 1087180 | Close-up of a drone in flight outdoors | [page](https://www.pexels.com/photo/flying-white-drone-tilt-shift-lens-photography-1087180/) |
| Inspection | 6165166 | Drone in flight near an urban construction site | [page](https://www.pexels.com/photo/low-angle-shot-of-a-drone-camera-flying-6165166/) |
| Maintenance | 32208773 | Man repairing a drone at a workbench with pliers, in a workshop | [page](https://www.pexels.com/photo/man-repairs-drone-using-pliers-in-workshop-32208773/) |
| Thermographie | 3823555 | Quadcopter carrying an infrared video camera, in flight above a wooded area | [page](https://www.pexels.com/photo/drone-flying-near-green-trees-in-forest-3823555/) |
| Agriculture (+ legacy `prestations`) | 34182367 | Spraying drone in flight over a plot, mountains in the background | [page](https://www.pexels.com/photo/advanced-agricultural-drone-spraying-crops-34182367/) |
| Vente | 9182739 | Close-up of a drone and its controller on a textured surface, at sunset | [page](https://www.pexels.com/photo/close-up-photo-of-a-dji-mavic-drone-9182739/) |
| Location | 37288723 | Drone ready for take-off in a field at sunrise | [page](https://www.pexels.com/photo/drone-in-scenic-agricultural-landscape-at-sunrise-37288723/) |

The `og:image` social card is a 1200×630 crop of the hero photograph.

## Removed by the C7 audit

| Photo ID | Was used for | Why it went |
| --- | --- | --- |
| 442150 | Thermographie | It is an IT technician configuring network cables in a server rack — not a drone photograph at all, and its alt text claimed "drone-based thermal inspection". Replaced by 3823555, whose frame genuinely contains an infrared camera on a quadcopter. |
| 15673268 | (earlier audit) | Aircraft cockpit — reads as manned aviation. |
| 11075016 | (earlier audit) | Light-aircraft inspection — reads as manned aviation. |

Three further alt texts were corrected without changing the photograph: the
topography card claimed an aerial photogrammetric survey (the frame is a
close-up of a drone in flight), the agriculture card claimed NDVI imagery (the
frame is a spraying drone), and the safety band said the equipment was "on the
ground" (it is a top view of a table set-up).

## ⚠ Open for the owner: the hero photograph

Pexels describes 28467369 as "a drone operator **in camouflage** standing in a
wind farm". Camouflage clothing is exactly the military read the content policy
above exists to prevent, and the alt text now says so plainly in all three
languages. Two ways forward, owner's choice:

- **Keep it** — the wind farm is a strong, honest backdrop, and the caption
  already marks it as an illustration.
- **Replace it** — verified civilian alternatives on Pexels: 33751637
  ("technician preps drone for flight next to utility truck"), 2446713 ("adult
  male handling a drone controller, preparing a drone for takeoff on an outdoor
  surface"), 5858521 ("photographer using a professional drone with camera in a
  city"). One line in `src/lib/images.ts` plus the three alt strings.

## Photographic direction for any future addition

Documentary, natural light, real operations; no renders, no toy drones, no
sci-fi, no exaggerated blue color grading. Before adding a photo: open its
Pexels page, copy the subject it actually describes into the alt text, and let
`<IllustrationTag />` caption it like every other frame on the site.
