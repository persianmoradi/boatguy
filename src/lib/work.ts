// Before/after pairs for the #work gallery: the client's own photos (EXIF stripped). Listed in display order:
// the first six are the strongest and are what "Alle" shows before "Vis flere". polish-01 is low-res, so it goes last.
import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n/ui';

import teak01b from '../assets/photos/teak/teak-01-before.jpg';
import teak01a from '../assets/photos/teak/teak-01-after.jpg';
import teak02b from '../assets/photos/teak/teak-02-before.jpg';
import teak02a from '../assets/photos/teak/teak-02-after.jpg';
import teak03b from '../assets/photos/teak/teak-03-before.jpg';
import teak03a from '../assets/photos/teak/teak-03-after.jpg';
import teak04b from '../assets/photos/teak/teak-04-before.jpg';
import teak04a from '../assets/photos/teak/teak-04-after.jpg';
import bottom01b from '../assets/photos/bottom/bottom-01-before.jpg';
import bottom01a from '../assets/photos/bottom/bottom-01-after.jpg';
import bottom02b from '../assets/photos/bottom/bottom-02-before.jpg';
import bottom02a from '../assets/photos/bottom/bottom-02-after.jpg';
import bottom03b from '../assets/photos/bottom/bottom-03-before.jpg';
import bottom03a from '../assets/photos/bottom/bottom-03-after.jpg';
import polish01b from '../assets/photos/polish/polish-01-before.jpg';
import polish01a from '../assets/photos/polish/polish-01-after.jpg';
import polish02b from '../assets/photos/polish/polish-02-before.jpg';
import polish02a from '../assets/photos/polish/polish-02-after.jpg';
import polish03b from '../assets/photos/polish/polish-03-before.jpg';
import polish03a from '../assets/photos/polish/polish-03-after.jpg';
import polish04b from '../assets/photos/polish/polish-04-before.jpg';
import polish04a from '../assets/photos/polish/polish-04-after.jpg';
import polish05b from '../assets/photos/polish/polish-05-before.jpg';
import polish05a from '../assets/photos/polish/polish-05-after.jpg';
import wash01b from '../assets/photos/wash/wash-01-before.jpg';
import wash01a from '../assets/photos/wash/wash-01-after.jpg';
import wash02b from '../assets/photos/wash/wash-02-before.jpg';
import wash02a from '../assets/photos/wash/wash-02-after.jpg';

export const WORK_CATEGORIES = ['polish', 'bottom', 'teak', 'wash'] as const;
export type WorkCategory = (typeof WORK_CATEGORIES)[number];

export type WorkItem = {
  id: string;
  category: WorkCategory;
  before: ImageMetadata;
  after: ImageMetadata;
  alt: Record<Lang, { before: string; after: string }>;
};

/** How many pairs "Alle" shows before "Vis flere". */
export const WORK_INITIAL = 6;

export const WORK: WorkItem[] = [
  {
    id: 'teak-01', category: 'teak', before: teak01b, after: teak01a,
    alt: {
      da: { before: 'Gråt, udtørret teakdæk på en sejlbåd før rengøring', after: 'Samme teakdæk efter rengøring, med varm gyldenbrun farve' },
      en: { before: 'Grey, dried-out teak deck on a sailboat before cleaning', after: 'The same teak deck after cleaning, warm golden brown again' },
    },
  },
  {
    id: 'bottom-03', category: 'bottom', before: bottom03b, after: bottom03a,
    alt: {
      da: { before: 'Bund tæt dækket af rurer og begroning før behandling', after: 'Samme bund efter rengøring og ny bundmaling' },
      en: { before: 'Hull bottom thick with barnacles and growth before treatment', after: 'The same bottom after cleaning and new antifouling' },
    },
  },
  {
    id: 'polish-02', category: 'polish', before: polish02b, after: polish02a,
    alt: {
      da: { before: 'Mat mørkeblåt skrog med rød stribe før polering', after: 'Samme skrog efter polering, med dyb glans' },
      en: { before: 'Dull navy hull with a red stripe before polishing', after: 'The same hull after polishing, with a deep gloss' },
    },
  },
  {
    id: 'teak-02', category: 'teak', before: teak02b, after: teak02a,
    alt: {
      da: { before: 'Gråt teak i cockpittet, fyldt med tovværk, før rengøring', after: 'Samme cockpit efter teakrengøring' },
      en: { before: 'Grey cockpit teak, covered in lines, before cleaning', after: 'The same cockpit after teak cleaning' },
    },
  },
  {
    id: 'bottom-01', category: 'bottom', before: bottom01b, after: bottom01a,
    alt: {
      da: { before: 'Afskallende blå bundmaling ved kølen før bundbehandling', after: 'Bunden efter behandling, med ny mørk bundmaling' },
      en: { before: 'Flaking blue antifouling near the keel before treatment', after: 'The bottom after treatment, with new dark antifouling' },
    },
  },
  {
    id: 'wash-01', category: 'wash', before: wash01b, after: wash01a,
    alt: {
      da: { before: 'Snavset cockpitdørk med stolefødder før vask', after: 'Samme cockpit efter vask, med sæderne monteret' },
      en: { before: 'Dirty cockpit floor with seat pedestals before washing', after: 'The same cockpit after washing, seats back in place' },
    },
  },
  {
    id: 'polish-03', category: 'polish', before: polish03b, after: polish03a,
    alt: {
      da: { before: 'Mat, plettet mørkeblåt skrog før polering', after: 'Mørkeblåt skrog efter polering, så himlen spejler sig' },
      en: { before: 'Dull, blotchy navy hull before polishing', after: 'Navy hull after polishing, reflecting the sky' },
    },
  },
  {
    id: 'teak-03', category: 'teak', before: teak03b, after: teak03a,
    alt: {
      da: { before: 'Gråt teak med grønne belægninger i cockpittet før rengøring', after: 'Samme cockpit efter teakrengøring' },
      en: { before: 'Grey cockpit teak with green growth before cleaning', after: 'The same cockpit after teak cleaning' },
    },
  },
  {
    id: 'bottom-02', category: 'bottom', before: bottom02b, after: bottom02a,
    alt: {
      da: { before: 'Begroet bund med rurer, set fra havnen', after: 'Bunden efter behandling, båden på bukke' },
      en: { before: 'Fouled bottom with barnacles, seen from the harbour', after: 'The bottom after treatment, boat on stands' },
    },
  },
  {
    id: 'polish-05', category: 'polish', before: polish05b, after: polish05a,
    alt: {
      da: { before: 'Falmet orange skrog med et enkelt poleret prøvefelt', after: 'Hele det orange skrog efter polering' },
      en: { before: 'Faded orange hull with one polished test patch', after: 'The whole orange hull after polishing' },
    },
  },
  {
    id: 'polish-04', category: 'polish', before: polish04b, after: polish04a,
    alt: {
      da: { before: 'Hvid gelcoat med gule striber og snavs før polering', after: 'Samme side efter polering, ren og blank' },
      en: { before: 'White gelcoat with yellow streaks and dirt before polishing', after: 'The same side after polishing, clean and glossy' },
    },
  },
  {
    id: 'teak-04', category: 'teak', before: teak04b, after: teak04a,
    alt: {
      da: { before: 'Gråt teak på sidedækket af en sejlbåd før rengøring', after: 'Sidedækkets teak efter rengøring' },
      en: { before: 'Grey side-deck teak on a sailboat before cleaning', after: 'The side-deck teak after cleaning' },
    },
  },
  {
    id: 'wash-02', category: 'wash', before: wash02b, after: wash02a,
    alt: {
      da: { before: 'Fordæk med alger og snavs omkring lugen før vask', after: 'Samme fordæk efter vask' },
      en: { before: 'Foredeck with algae and dirt around the hatch before washing', after: 'The same foredeck after washing' },
    },
  },
  {
    id: 'polish-01', category: 'polish', before: polish01b, after: polish01a,
    alt: {
      da: { before: 'Kalket rødt skrog på en Arvor 250 AS før polering', after: 'Samme skrog efter polering' },
      en: { before: 'Chalky red hull of an Arvor 250 AS before polishing', after: 'The same hull after polishing' },
    },
  },
];
