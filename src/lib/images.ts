/**
 * Photography system — FEL DRONE.
 *
 * One coherent direction, and one hard rule: only real, professional
 * DRONE / UAV photography — operators, aircraft, controllers, workshops,
 * field missions. Manned aviation (cockpits, airliners, light aircraft,
 * airfields) is excluded by policy: the site must never read as an
 * airline or a military unit. No renders, no toy drones, no sci-fi, no
 * staged stock "cheese". Every asset is licensed stock photography hosted
 * on the Pexels CDN under the Pexels License (free for commercial use, no
 * attribution required — see docs/IMAGES.md for the full inventory).
 *
 * Crops and compression are pinned through CDN parameters, so each image
 * renders at exactly the aspect ratio of its layout container — zero
 * cumulative layout shift — while `srcSet` lets the browser download only
 * the size it needs.
 *
 * NOTE — portability: if the company later hosts optimized files locally
 * (e.g. /images/hero-drone.webp), only the `src`/`srcSet` produced by
 * `photo()` below needs to change; components never hard-code a URL.
 */

export type Img = {
  alt: string;
  src: string;
  srcSet: string;
  sizes: string;
  width: number;
  height: number;
};

/** Build a Pexels CDN URL: cropped to w×h, auto-compressed, sRGB. */
function pexels(id: number, w: number, h: number): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
}

type PhotoConfig = {
  id: number;
  alt: string;
  /** Natural layout ratio, e.g. [4, 5] for a portrait column. */
  ratio: [number, number];
  /** Match the component's CSS layout to guide `sizes`. */
  sizes: string;
};

/**
 * Master file is 1600 px wide (covers a 5-column desktop image at 2× DPI);
 * a 800 px variant serves phones and narrow tablets.
 */
function photo({ id, alt, ratio, sizes }: PhotoConfig): Img {
  const [rw, rh] = ratio;
  const width = 1600;
  const height = Math.round((width * rh) / rw);
  const mWidth = 800;
  const mHeight = Math.round((mWidth * rh) / rw);
  return {
    alt,
    src: pexels(id, width, height),
    srcSet: `${pexels(id, mWidth, mHeight)} 800w, ${pexels(id, width, height)} 1600w`,
    sizes,
    width,
    height,
  };
}

/* ------------------------------------------------------------------ */
/* Section imagery                                                      */
/* ------------------------------------------------------------------ */

export const heroImage: Img = photo({
  /* C6 — was 28467369, "a drone operator in camouflage standing in a wind
     farm". Camouflage is precisely the military read this file's policy exists
     to prevent, and the owner chose to replace the frame rather than keep it
     (2026-09-17). 33751637 is a civilian field technician preparing an aircraft
     for launch beside a utility truck, verified on its Pexels page, and it is
     natively 4:5 — this slot's ratio — so the pinned crop loses nothing. */
  /* 2027-01-01 — 33751637 showed a utility truck lettered with another
     company's name (ELITE POWER GROUP). 997134 (Peter Fazekas, Pexels licence)
     carries no readable name or logo: a drone in flight above a field at
     sunset, native 2:3, cropped to this slot's 4:5. */
  /* 2027-01-01 (later) — the owner did not like 997134. 24334982 (Julien R,
     Pexels licence) is an aerial view of farmland and hills at sunset, taken
     from a drone: no aircraft, no name, no logo in frame, native 4:5. It says
     the headline (« measured from the air ») rather than showing a product. */
  id: 24334982,
  alt: "Vue aérienne de parcelles agricoles et de collines au coucher du soleil",
  ratio: [4, 5],
  sizes: "(max-width: 1023px) 100vw, 44vw",
});

export const controlImage: Img = photo({
  id: 8981852,
  alt: "Gros plan de mains tenant la radiocommande d'un drone, avec un smartphone fixé dessus, en extérieur",
  ratio: [4, 5],
  sizes: "(max-width: 1023px) 92vw, 38vw",
});

export const safetyImage: Img = photo({
  /* 2027-01-01 — 34585109 showed a printed form of another company and a
     maker logo on the controller. 16469575 is a silhouette, no mark. */
  id: 16469575,
  alt: "Silhouette d'un télépilote tendant la main vers un drone en vol, au crépuscule",
  ratio: [4, 5],
  sizes: "(max-width: 1023px) 92vw, 32vw",
});

/* ------------------------------------------------------------------ */
/* Service cards — consistent framing: hands-on, documentary, warm    */
/* natural light, no renders. Each subject verified on its Pexels     */
/* page as real UAV / drone-operations photography (re-verified for   */
/* C7 on 2026-09-17: every `alt` below describes what the photograph  */
/* actually shows — never an output, a sensor or a deliverable the    */
/* frame does not contain — and every one of them is captionned       */
/* "illustration" on the page by <IllustrationTag />).                */
/* ------------------------------------------------------------------ */

export const serviceImages: Record<string, Img> = {
  topographie: photo({
    /* Was 1087180 (a small consumer drone). 34585109 is already in the
       catalogue (the safety band, not on the home page): a folding survey-class
       drone, its controller and a flight sheet on a field table. */
    /* 2027-01-01 — 34585109 replaced (third-party name on the form, maker
       logo on the controller). 20434945: aerial view of an earthworks site,
       no readable name or logo. */
    id: 20434945,
    alt: "Vue aérienne d'un terrain en terrassement, avec un tas de pierres et une route",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  inspection: photo({
    id: 6165166,
    alt: "Drone en vol à proximité d'un chantier en zone urbaine",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  maintenance: photo({
    /* 2027-01-01 — 32208773 showed a third-party brand on the equipment.
       5583091: three screwdrivers on a workbench, no mark. */
    id: 5583091,
    alt: "Trois tournevis posés sur un plan de travail en bois",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  thermographie: photo({
    /* C7 — was 442150, which is an IT technician cabling a server rack: not a
       drone photograph, and a false description of a thermal service. 3823555 is
       a quadcopter carrying an infrared camera, verified on its Pexels page. */
    /* 2027-01-01 — 3823555 showed the model name printed on the arm.
       Service not published today; 16469575 has no mark. */
    id: 16469575,
    alt: "Silhouette d'un télépilote tendant la main vers un drone en vol, au crépuscule",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  agriculture: photo({
    id: 34182367,
    alt: "Drone de traitement en vol au-dessus d'une parcelle, montagnes en arrière-plan",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  vente: photo({
    /* 2027-01-01 — 9182739 showed the maker logo on the controller.
       11620150: a drone far away above fields, no readable mark. */
    id: 11620150,
    alt: "Drone en vol dans un ciel bleu au-dessus de champs cultivés",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  location: photo({
    id: 37288723,
    alt: "Drone prêt au décollage dans un champ au lever du soleil",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
  // Legacy keys for V8 compatibility (kept, not used in V10 primary)
  prestations: photo({
    id: 34182367,
    alt: "Drone de traitement en vol au-dessus d'une parcelle cultivée",
    ratio: [16, 10],
    sizes: "(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 29vw",
  }),
};

/** 1200×630 crop for social preview cards — the hero frame (24334982). */
export const ogImageUrl = pexels(24334982, 1200, 630);
