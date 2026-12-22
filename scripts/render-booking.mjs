// Rezervasiya səhifəsi (/booking/): reklamın apardığı yüngül səhifə, 4 dildə. Mətnlər src/i18n/*.json → booking.
// Çıxış: src/booking, src/en/booking, src/ru/booking, src/tr/booking. Yaradılan faylları əl ilə redaktə etmə.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { head } from './render-blog.mjs';
import { LANGS } from './render-pages.mjs';
import { LEGAL_LABELS } from './render-legal.mjs';
import { CONFIG } from '../src/js/config.js';
import { reelsPrice, fmt } from '../src/js/pricing.js';
import { waHref } from '../src/js/booking.js';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const UPDATED = '2026-12-23';
const BRANDS = ['PAŞA Bank', 'ABB Bank', 'ORZAX'];
// 1 saatlıq çəkiliş 22:00-a qədər bitməlidir
const HOURS = Array.from({ length: 14 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`);

const icon = (d, size, cls = '') => `<svg${cls && ` class="${cls}"`} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CHAT = 'M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5z';

// Rəqəm sözdən ayrılıb sətrin sonunda qalmasın
const glue = s => s.replace(/(\d) /g, '$1\u00a0');

const row = (name, label, options) => `
        <label class="bk-row"><span class="mut">${label}</span><select name="${name}">${options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></label>`;

/** Səhifələri yaradır. Qaytarır: Vite input-ları və sitemap üçün URL-lər. */
export function renderBooking({ siteUrl = '' } = {}) {
  siteUrl = siteUrl.replace(/\/$/, '');
  const pages = [];
  const urls = [];
  const alternates = siteUrl ? LANGS.map(l => ({ code: l.code, url: `${siteUrl}/${l.dir}booking/` })) : [];

  for (const lang of LANGS) {
    const t = JSON.parse(readFileSync(resolve(SRC, 'i18n', `${lang.code}.json`), 'utf8'));
    const b = t.booking;
    const root = '../'.repeat(lang.dir ? 2 : 1);
    const siteRoot = root + lang.dir;
    const url = siteUrl ? `${siteUrl}/${lang.dir}booking/` : '';
    const title = b.title.replace('{P}', fmt(reelsPrice()));
    const legal = LEGAL_LABELS[lang.code] ? [siteRoot, LEGAL_LABELS[lang.code]] : [`${root}en/`, LEGAL_LABELS.en];
    // Brauzerdə mesajı yığmaq üçün lazım olan mətnlər (src/js/booking.js)
    const runtime = { wa: t.wa.general, wa_place: t.wa_place };
    for (const k of Object.keys(b)) if (/^(h1_(reels|podcast)|msg_|sum_|months$|weekdays$)/.test(k)) runtime[k] = /^(h1|sum)_/.test(k) ? glue(b[k]) : b[k];

    const html = head({
      lang: { code: lang.code, locale: t.locale }, title, description: b.description, url, root, alternates, type: 'website',
      ogImage: `${siteUrl ? `${siteUrl}/` : root}og/og-${lang.code}.jpg`,
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: b.description, inLanguage: lang.code, ...(url && { url }) },
    }).replace('</head>', `  <link rel="stylesheet" href="${root}styles/booking.css">
  <script type="module" src="${root}js/booking.js"></script>
  <noscript><style>.bk-rows { display: none; }</style></noscript>
</head>`) + `
<body>
<header class="nav">
  <div class="wrap nav-in">
    <a class="logo" href="${siteRoot}" aria-label="${t.nav.home_aria}"><span class="logo-dot" aria-hidden="true"></span>Y POD</a>
    <div class="nav-end bk-nav">
      <div class="lg" role="group" aria-label="${t.nav.lang_aria}">${LANGS.map(l => `
        <a href="${root}${l.dir}booking/" hreflang="${l.code}" lang="${l.code}"${l.code === lang.code ? ' aria-current="page"' : ''}>${l.code.toUpperCase()}</a>`).join('')}
      </div>
    </div>
  </div>
</header>
<main class="blog">
  <div class="wrap">
    <form class="bk" id="booking" autocomplete="off" aria-label="${b.form}">
      <div class="bk-intro">
        <h1 class="hd bk-h1">${glue(b.h1_a)}<br><span class="mk" data-result>${glue(b.h1_reels)}</span></h1>
        <p class="bk-lead">${b.lead}</p>
      </div>
      <div class="bk-form">
        <div class="bk-rows">${[
          row('service', b.service, [['reels', b.reels], ['podcast', b.podcast]]),
          row('place', t.place.label, [['studio', t.place.studio], ['onsite', t.place.onsite]]),
          row('date', b.day, [['', b.pick]]),
          row('hour', b.hour, [['', b.pick], ...HOURS.map(h => [h, h])]),
        ].join('')}
        </div>
        <p class="bk-price" aria-live="polite"><span class="mut" data-sum>${glue(b.sum_reels)}</span><span class="hd bk-num"><span data-price>${fmt(reelsPrice())}</span> ${t.prices.cur}</span></p>
        <a class="btn btn-p btn-block" data-send href="${waHref(t.wa.general)}" target="_blank" rel="noopener">${icon(CHAT, 20)}${t.contact.wa}</a>
        <p class="mut bk-note">${b.note}</p>
      </div>
      <div class="bk-contact">
        <p class="mut">${b.trust} ${BRANDS.join(', ')}</p>
        <p class="mut"><a href="tel:${CONFIG.phone}">${b.phone}</a><span>${t.contact.hours}</span></p>
        <a href="${CONFIG.mapsUrl}" target="_blank" rel="noopener">${t.contact.address}</a>
      </div>
    </form>
  </div>
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <span class="mut foot-copy">${t.footer.copy} <a class="foot-blog" href="${legal[0]}privacy/">${legal[1].privacy}</a></span>
  </div>
</footer>
<script type="application/json" id="booking-i18n">${JSON.stringify(runtime).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
    const file = resolve(SRC, lang.dir, 'booking', 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    pages.push({ name: `booking-${lang.code}`, file });
    if (url) urls.push({ loc: url, lastmod: UPDATED, alternates });
  }
  return { pages, urls };
}
