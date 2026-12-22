// Rezervasiya səhifəsi (/booking/): seçimlərdən WhatsApp mesajı yığır.
// Heç nə saxlanmır və göndərilmir: müştəri mesajı WhatsApp-da özü göndərir. Boş saatlar göstərilmir (sahibkarın qərarı).
import { CONFIG } from './config.js';
import { reelsPrice, fullPrice, fmt } from './pricing.js';

const DAY = 864e5;

/** Sabahdan başlayan günlər. */
export const bookingDays = (todayIso, count = 30) => Array.from({ length: count }, (_, i) => new Date(Date.parse(todayIso) + (i + 1) * DAY).toISOString().slice(0, 10));

export function dateText(iso, T) {
  const d = new Date(iso);
  return T.msg_date
    .replace('{d}', d.getUTCDate())
    .replace('{m}', T.months[d.getUTCMonth()])
    .replace('{w}', T.weekdays[(d.getUTCDay() + 6) % 7]);
}

/** Seçilməyən gün və saat mesaja düşmür. */
export const messageText = ({ service, place, date, hour }, T) => `${T.wa.replace(/\.$/, ': ')}${[
  T[`msg_${service}`],
  T.wa_place[place],
  date && dateText(date, T),
  hour && T.msg_time.replace('{h}', hour),
].filter(Boolean).join(', ')}.`;
export const waHref = text => `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
export const bookingPrice = ({ service, place }) => (service === 'reels' ? reelsPrice(place) : fullPrice(0, place));

/** Analytics hadisəsi: gün və ya saat seçib WhatsApp-a keçənlər. Adını dəyişsən, Analytics-də də dəyiş. */
export const bookingEvent = ({ service, place, date, hour }) => (date || hour ? ['booking_whatsapp', { service, place }] : null);

function init(form) {
  const T = JSON.parse(document.getElementById('booking-i18n').textContent);
  const $ = s => form.querySelector(s);
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date());

  form.date.append(...bookingDays(today()).map(iso => new Option(dateText(iso, T), iso)));

  const read = () => Object.fromEntries(new FormData(form));
  const link = $('[data-send]');

  const render = () => {
    const state = read();
    link.href = waHref(messageText(state, T));
    $('[data-price]').textContent = fmt(bookingPrice(state));
    $('[data-result]').textContent = T[`h1_${state.service}`];
    $('[data-sum]').textContent = T[`sum_${state.service}`];
  };

  link.addEventListener('click', () => {
    const event = bookingEvent(read());
    if (event) window.gtag?.('event', ...event);
  });
  form.addEventListener('change', render);
  // Səhifə gecədən açıq qalıbsa, keçmiş günlər siyahıdan çıxır.
  document.addEventListener('visibilitychange', () => {
    const now = today();
    for (const o of [...form.date.options]) if (o.value && o.value <= now) o.remove();
    render();
  });
  render();
}

if (typeof document !== 'undefined') init(document.getElementById('booking'));
