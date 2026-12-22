import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bookingDays, bookingEvent, bookingPrice, messageText, waHref } from '../src/js/booking.js';
import { contactEvent } from '../src/js/analytics.js';
import { renderBooking } from '../scripts/render-booking.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const texts = code => { const t = JSON.parse(read(`src/i18n/${code}.json`)); return { ...t.booking, wa: t.wa.general, wa_place: t.wa_place }; };
const LANGS = ['az', 'ru', 'en', 'tr'];
const full = { service: 'reels', place: 'studio', date: '2026-12-25', hour: '14:00' };

test('rezervasiya mesajı 4 dildə: gün, həftə günü və saat aydındır (avtomatik rezerv bunları oxuyur)', () => {
  assert.equal(messageText(full, texts('az')), 'Salam! Çəkilişə yazılmaq istəyirəm: Reels Paketi, studiyada, 25 dekabr, cümə, saat 14:00.');
  assert.equal(messageText(full, texts('ru')), 'Здравствуйте! Хочу записаться на съёмку: пакет Reels, в студии, 25 декабря, пятница, в 14:00.');
  assert.equal(messageText(full, texts('en')), 'Hello! I would like to book a shoot: Reels Package, in the studio, Friday 25 December, at 14:00.');
  assert.equal(messageText(full, texts('tr')), 'Merhaba! Çekim günü almak istiyorum: Reels Paketi, stüdyoda, 25 Aralık Cuma, saat 14:00.');
});

test('seçilməyən gün və saat mesaja düşmür', () => {
  assert.equal(messageText({ service: 'podcast', place: 'onsite', date: '', hour: '' }, texts('az')), 'Salam! Çəkilişə yazılmaq istəyirəm: podkast (1 kamera, çəkiliş və montaj), öz məkanımda, səyyar studiya.');
  assert.match(messageText({ ...full, date: '' }, texts('en')), /in the studio, at 14:00\.$/);
});

test('günlər: sabahdan başlayır, ay və il keçidi düzdür', () => {
  const days = bookingDays('2026-12-23');
  assert.equal(days.length, 30);
  assert.equal(days[0], '2026-12-24');
  assert.equal(days[8], '2027-01-01');
  assert.equal(days.at(-1), '2027-01-22');
});

test('rezervasiya səhifəsindəki qiymətlər saytdakı cədvəllə eynidir', () => {
  assert.equal(bookingPrice({ service: 'reels', place: 'studio' }), 150);
  assert.equal(bookingPrice({ service: 'reels', place: 'onsite' }), 250);
  assert.equal(bookingPrice({ service: 'podcast', place: 'studio' }), 170);
  assert.equal(bookingPrice({ service: 'podcast', place: 'onsite' }), 240);
});

test('Analytics: düymə WhatsApp kliki sayılır, gün və ya saat seçilibsə əlavə hadisə gedir', () => {
  assert.equal(contactEvent(waHref('Salam')), 'click_whatsapp');
  assert.deepEqual(bookingEvent(full), ['booking_whatsapp', { service: 'reels', place: 'studio' }]);
  assert.equal(bookingEvent({ service: 'reels', place: 'studio' }), null);
});

test('rezervasiya mətnləri: 4 dildə eyni açarlar, 12 ay, 7 gün', () => {
  const keys = Object.keys(texts('az')).sort();
  for (const l of LANGS) {
    const T = texts(l);
    assert.deepEqual(Object.keys(T).sort(), keys, l);
    assert.deepEqual([T.months.length, T.weekdays.length], [12, 7], l);
  }
});

test('rezervasiya səhifələri: 4 dil, hreflang, boş yer tutucu qalmır', () => {
  const { pages, urls } = renderBooking({ siteUrl: 'https://example.test' });
  const html = pages.map(p => readFileSync(p.file, 'utf8'));
  renderBooking(); // lokal fayllar ünvansız versiyada qalsın
  assert.deepEqual(urls.map(u => u.loc), ['', 'en/', 'ru/', 'tr/'].map(d => `https://example.test/${d}booking/`));
  for (const h of html) {
    assert.equal((h.match(/rel="alternate" hreflang=/g) || []).length, 5);
    assert.doesNotMatch(h, /undefined|\{P\}|\{\{/);
    assert.match(h, /<title>[^<]*150 AZN/);
    assert.match(h, /src="[./]*js\/booking\.js"/);
  }
});
