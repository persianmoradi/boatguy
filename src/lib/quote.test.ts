// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateQuote, staffEmail, customerEmail, FILE_LIMITS, PRICE_GUIDE, priceHint, priceGuideText } from './quote.ts';

const good = { name: 'Ole', email: 'ole@example.com', location: 'Skovshoved Havn', length: '9,5', services: ['exterior', 'teak'], condition: 'average', lang: 'da' };
const jpg = (size = 1000) => ({ name: 'a.jpg', type: 'image/jpeg', size });

test('a complete request passes', () => {
  const r = validateQuote(good, [jpg()]);
  assert.equal(r.ok, true);
  assert.equal(r.data.length, 9.5);
});

test('missing and malformed fields are reported per field', () => {
  const r = validateQuote({ ...good, name: ' ', email: 'nope', location: '', length: '200', services: [] }, []);
  assert.equal(r.ok, false);
  assert.deepEqual(r.errors, { name: 'required', email: 'email', location: 'required', length: 'length', services: 'services' });
});

test('unknown services and enum values are dropped, not trusted', () => {
  const r = validateQuote({ ...good, services: ['exterior', '<script>'], condition: 'terrible' }, []);
  assert.deepEqual(r.data.services, ['exterior']);
  assert.equal(r.data.condition, 'average');
});

test('photo limits: count, type and size', () => {
  assert.equal(validateQuote(good, Array(FILE_LIMITS.count + 1).fill(jpg())).errors.photos, 'files');
  assert.equal(validateQuote(good, [{ name: 'x.exe', type: 'application/x-msdownload', size: 10 }]).errors.photos, 'fileType');
  assert.equal(validateQuote(good, [jpg(FILE_LIMITS.eachBytes + 1)]).errors.photos, 'fileSize');
  // HEIC with an empty type is accepted by extension; an untyped non-image is not
  assert.equal(validateQuote(good, [{ name: 'IMG_1.HEIC', type: '', size: 10 }]).ok, true);
  assert.equal(validateQuote(good, [{ name: 'notes.txt', type: '', size: 10 }]).errors.photos, 'fileType');
});

test('the staff email escapes what the customer typed', () => {
  const r = validateQuote({ ...good, message: '<img src=x onerror=alert(1)>' }, []);
  assert.ok(!staffEmail(r.data, 0).html.includes('<img'));
});

test('no estimate or price appears in the emails', () => {
  const d = validateQuote(good, []).data;
  for (const lang of ['da', 'en'] as const) {
    const mails = [staffEmail(d, 0).text, customerEmail({ ...d, lang }).text].join('\n');
    assert.ok(!/overslag|estimate|kr\./i.test(mails));
  }
});

test('guide prices are exactly the client\'s figures', () => {
  assert.deepEqual(PRICE_GUIDE.exterior, { ...PRICE_GUIDE.exterior, kind: 'range', min: 5500, max: 13500 });
  assert.deepEqual(PRICE_GUIDE.interior, { ...PRICE_GUIDE.interior, kind: 'range', min: 4000, max: 11000 });
  assert.equal(PRICE_GUIDE.teak.kind, 'onRequest');
  assert.equal(PRICE_GUIDE.fullBottom.kind, 'inspection');
  assert.equal(PRICE_GUIDE.antifouling.kind, 'inspection');
  const p = PRICE_GUIDE.polish;
  assert.equal(p.kind, 'examples');
  if (p.kind !== 'examples') return;
  assert.equal(p.tolerance, 0.1);
  assert.deepEqual(p.examples.map((e) => [e.boat, e.price]), [['Fairline 31 Fly', 19800], ['Princess 38 Fly', 28800], ['Sealine T50', 53100]]);
  assert.equal(priceHint('interior', 'da'), '4.000–11.000 kr');
  assert.equal(priceHint('exterior', 'en'), '5,500–13,500 DKK');
  assert.equal(priceHint('polish', 'da'), 'Eksempler: Fairline 31 ca. 19.800 kr · Princess 38 ca. 28.800 kr · Sealine T50 ca. 53.100 kr (±10 %, inkl. vask og keramisk coating)');
});

test('the FAQ price answer is built from the guide figures', () => {
  const da = priceGuideText('da');
  for (const f of ['5.500–13.500 kr', '4.000–11.000 kr', 'Fairline 31 ca. 19.800 kr', 'Princess 38 ca. 28.800 kr', 'Sealine T50 ca. 53.100 kr', '±10 %', 'besigtigelse']) assert.ok(da.includes(f), f);
  const en = priceGuideText('en');
  for (const f of ['5,500–13,500 DKK', '4,000–11,000 DKK', 'Sealine T50 approx. 53,100 DKK', '±10%', 'on request']) assert.ok(en.includes(f), f);
  assert.ok(!/[<>]/.test(da + en)); // plain text: it goes into the FAQPage JSON-LD as is
});
