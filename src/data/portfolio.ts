/**
 * FEL DRONE — « Nos réalisations » / « نماذج من أعمالنا » / « Examples of our work ».
 *
 * Only real FEL DRONE work goes here: photographs taken on the company's own
 * missions, with the client's agreement when a site or a person can be
 * recognised. No stock photo, no invented client, no invented figure.
 *
 * While this list is empty the section is not rendered at all: no heading, no
 * placeholder, no navigation entry. Add one entry and it appears on the home
 * page, in every language. How to add one: docs/A_REMPLIR.md, section
 * « نماذج من أعمالنا ».
 */
import type { Locale } from "../i18n/types";

type Localized = Record<Locale, string>;

export type PortfolioItem = {
  /** Stable identifier, ASCII: "releve-ain-el-assel-2027". */
  id: string;
  image: {
    /** File placed in `public/portfolio/`, written without a leading slash:
     *  "portfolio/releve-ain-el-assel-2027.webp". */
    src: string;
    /** Real pixel size of the file (recommended 1600 × 1000). */
    width: number;
    height: number;
    /** What the photograph shows, in each language (read by screen readers). */
    alt: Localized;
  };
  /** Short title of the work, in each language. */
  title: Localized;
  /** One or two sentences: what was done, where. Facts only. */
  description: Localized;
  /** Optional: place and year, printed as they are written. */
  place?: Localized;
  year?: string;
};

export const PORTFOLIO: PortfolioItem[] = [];

export const hasPortfolio = (): boolean => PORTFOLIO.length > 0;
