// Checks a quote request before anything is sent. Used by the API (the trust boundary) and mirrored in the browser.
export const SERVICE_KEYS = ['polish', 'fullBottom', 'antifouling', 'interior', 'exterior', 'teak'] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];
export type Condition = 'good' | 'average' | 'poor';

// Guide prices: the client's own figures, shown as hints only. No calculator, no totals, never in the emails.
type Text = { da: string; en: string };
export type PriceGuide =
  | { kind: 'range'; min: number; max: number; note: Text }
  | { kind: 'inspection' }
  | { kind: 'onRequest'; note: Text }
  | { kind: 'examples'; tolerance: number; note: Text; examples: { boat: string; short: string; price: number }[] };
export const PRICE_GUIDE: Record<ServiceKey, PriceGuide> = {
  polish: {
    kind: 'examples',
    tolerance: 0.1,
    note: {
      da: 'Eksempler fra rigtige overslag, hver ±10 %, inkl. to-trins polering, keramisk shampoovask og 7H keramisk coating.',
      en: 'Examples from real estimates, each ±10%, including two-step polish, ceramic shampoo wash and 7H ceramic coating.',
    },
    examples: [
      { boat: 'Fairline 31 Fly', short: 'Fairline 31', price: 19800 },
      { boat: 'Princess 38 Fly', short: 'Princess 38', price: 28800 },
      { boat: 'Sealine T50', short: 'Sealine T50', price: 53100 },
    ],
  },
  fullBottom: { kind: 'inspection' },
  antifouling: { kind: 'inspection' },
  interior: { kind: 'range', min: 4000, max: 11000, note: { da: 'Afhænger af bådens størrelse og interiørets stand.', en: 'Depends on boat size and condition of the interior.' } },
  exterior: { kind: 'range', min: 5500, max: 13500, note: { da: 'Sæsonvask inkl. aftørring. Afhænger af bådens størrelse og stand.', en: 'Seasonal wash incl. drying. Depends on boat size and condition.' } },
  teak: { kind: 'onRequest', note: { da: 'Efter vurdering af mængden og standen af teak.', en: 'After assessing the amount and condition of the teak.' } },
};

/** 19800 -> "19.800" (da) or "19,800" (en); fixed separators so server and browser agree. */
export const formatKr = (n: number, lang: 'da' | 'en') => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'da' ? '.' : ',');
const kr = (n: number, lang: 'da' | 'en') => (lang === 'da' ? `${formatKr(n, lang)} kr` : `${formatKr(n, lang)} DKK`);

/** The short hint shown under a service in the quote form. */
export function priceHint(key: ServiceKey, lang: 'da' | 'en') {
  const g = PRICE_GUIDE[key];
  const da = lang === 'da';
  if (g.kind === 'range') return da ? `${formatKr(g.min, lang)}–${formatKr(g.max, lang)} kr` : `${formatKr(g.min, lang)}–${formatKr(g.max, lang)} DKK`;
  if (g.kind === 'inspection') return da ? 'Pris efter besigtigelse' : 'Price after inspection';
  if (g.kind === 'onRequest') return da ? 'Pris på forespørgsel' : 'Price on request';
  const list = g.examples.map((e) => `${e.short} ${da ? 'ca.' : 'approx.'} ${kr(e.price, lang)}`).join(' · ');
  const pct = Math.round(g.tolerance * 100);
  return da ? `Eksempler: ${list} (±${pct} %, inkl. vask og keramisk coating)` : `Examples: ${list} (±${pct}%, incl. wash and ceramic coating)`;
}
/** The guide prices as short plain-text sentences (FAQ answer and its FAQPage JSON-LD). Built from PRICE_GUIDE, never retyped. */
export function priceGuideText(lang: 'da' | 'en') {
  const da = lang === 'da';
  const range = (k: 'exterior' | 'interior') => {
    const g = PRICE_GUIDE[k];
    return g.kind === 'range' ? `${formatKr(g.min, lang)}–${formatKr(g.max, lang)} ${da ? 'kr' : 'DKK'}` : '';
  };
  const p = PRICE_GUIDE.polish;
  const ex = p.kind === 'examples' ? p.examples.map((e) => `${e.short} ${da ? 'ca.' : 'approx.'} ${kr(e.price, lang)}`).join(', ') : '';
  const pct = p.kind === 'examples' ? Math.round(p.tolerance * 100) : 0;
  return da
    ? [
        `Vejledende priser: Sæsonvask ${range('exterior')}. Indvendig rengøring ${range('interior')}.`,
        `Polering, eksempler: ${ex}. Hver ±${pct} %, inkl. vask og keramisk coating.`,
        'Teakrengøring: pris på forespørgsel. Bundbehandling og bundmaling: pris efter besigtigelse.',
        'Den endelige pris fastsættes efter besigtigelse.',
      ].join(' ')
    : [
        `Guide prices: seasonal wash ${range('exterior')}. Interior cleaning ${range('interior')}.`,
        `Polishing, examples: ${ex}. Each ±${pct}%, incl. wash and ceramic coating.`,
        'Teak cleaning: price on request. Bottom treatment and antifouling: price after inspection.',
        'The final price is set after inspection.',
      ].join(' ');
}
/** boat length bounds in metres */
export const LENGTH = { min: 2, max: 40 };

export const FILE_LIMITS = { count: 5, eachBytes: 5 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'] };

export type QuoteError = 'required' | 'email' | 'length' | 'services' | 'files' | 'fileType' | 'fileSize';
export type QuoteData = {
  lang: 'da' | 'en';
  name: string;
  email: string;
  phone: string;
  location: string;
  model: string;
  message: string;
  length: number;
  condition: Condition;
  services: ServiceKey[];
};
type FileLike = { name: string; type: string; size: number };

const one = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const text = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validateQuote(fields: Record<string, unknown>, files: FileLike[]) {
  const errors: Record<string, QuoteError> = {};
  const name = text(fields.name, 120);
  const email = text(fields.email, 200);
  const location = text(fields.location, 200);
  const length = Number(String(fields.length ?? '').replace(',', '.'));
  const services = (Array.isArray(fields.services) ? fields.services : [fields.services]).filter((s): s is ServiceKey => SERVICE_KEYS.includes(s as ServiceKey));

  if (!name) errors.name = 'required';
  if (!email) errors.email = 'required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'email';
  if (!location) errors.location = 'required';
  if (!Number.isFinite(length) || length < LENGTH.min || length > LENGTH.max) errors.length = 'length';
  if (!services.length) errors.services = 'services';
  if (files.length > FILE_LIMITS.count) errors.photos = 'files';
  // some browsers send HEIC photos with no type at all: judge those by their extension
  else if (files.some((f) => !FILE_LIMITS.types.includes(f.type) && !(f.type === '' && /\.(heic|heif)$/i.test(f.name)))) errors.photos = 'fileType';
  else if (files.some((f) => f.size > FILE_LIMITS.eachBytes)) errors.photos = 'fileSize';

  const data: QuoteData = {
    lang: one(fields.lang, ['da', 'en'], 'da'),
    name,
    email,
    phone: text(fields.phone, 40),
    location,
    model: text(fields.model, 120),
    message: text(fields.message, 3000),
    length,
    condition: one(fields.condition, ['good', 'average', 'poor'], 'average'),
    services: [...new Set(services)],
  };
  return { ok: Object.keys(errors).length === 0, errors, data };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** The email TheBoatGuy receives (always in Danish), as plain text and HTML. */
export function staffEmail(d: QuoteData, photoCount: number) {
  const rows: [string, string][] = [
    ['Navn', d.name],
    ['E-mail', d.email],
    ['Telefon', d.phone || '–'],
    ['Båd', `${d.length} m${d.model ? `, ${d.model}` : ''}`],
    ['Stand', d.condition],
    ['Havn / sted', d.location],
    ['Ydelser', d.services.join(', ')],
    ['Billeder', String(photoCount)],
    ['Besked', d.message || '–'],
    ['Sprog', d.lang],
  ];
  return {
    subject: `Tilbudsforespørgsel: ${d.name}, ${d.length} m`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows.map(([k, v]) => `<tr><td style="color:#555;vertical-align:top"><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`,
  };
}

/** The confirmation the customer receives, in their language. */
export function customerEmail(d: QuoteData) {
  const da = d.lang === 'da';
  const subject = da ? 'Vi har modtaget din forespørgsel' : 'We have received your request';
  const body = da
    ? `Hej ${d.name}\n\nTak for din forespørgsel om bådpleje. Vi vender tilbage med et forslag til arbejdet.\n\nVenlig hilsen\nTheBoatGuy.dk\n+45 91 46 79 78 · info@theboatguy.dk`
    : `Hi ${d.name}\n\nThank you for your boat care request. We will come back to you with a proposal for the work.\n\nKind regards\nTheBoatGuy.dk\n+45 91 46 79 78 · info@theboatguy.dk`;
  return { subject, text: body, html: `<div style="font-family:sans-serif;font-size:15px;line-height:1.5">${esc(body).replace(/\n/g, '<br>')}</div>` };
}
