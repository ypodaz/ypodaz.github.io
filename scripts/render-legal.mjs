// Məxfilik siyasəti (/privacy/) və Məlumatın silinməsi (/data-deletion/): az və en.
// Meta (Instagram API) tətbiqi üçün ictimai URL-lərdir. Yaradılan səhifələri əl ilə redaktə etmə: mətni bu faylda dəyiş.
// Çıxış: src/privacy, src/data-deletion, src/en/privacy, src/en/data-deletion
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { head } from './render-blog.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'src');

const UPDATED = '2026-12-22';
const PHONE = '055 530 35 32';
const WA = 'https://wa.me/994555303532';
const IG = 'https://www.instagram.com/ypod.az/';

// Footer linkləri (render-pages.mjs də istifadə edir). ru səhifəsi en versiyasına yönəldir.
export const LEGAL_LABELS = {
  az: { privacy: 'Məxfilik siyasəti', deletion: 'Məlumatın silinməsi' },
  en: { privacy: 'Privacy Policy', deletion: 'Data deletion' },
};

const TEXT = {
  az: {
    locale: 'az_AZ',
    months: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
    updated: 'Yenilənib',
    home: 'Ana səhifə',
    crumbs_aria: 'Səhifənin yeri',
    book: 'Rezerv edin',
    copy: '© 2026 Y Pod. Bakı.',
    privacy: {
      title: 'Məxfilik siyasəti — Y Pod',
      description: 'Y Pod sizin yazdığınız mesajlardan və əlaqə məlumatlarından necə istifadə edir, harada saxlayır və necə sildirə bilərsiniz.',
      h1: 'Məxfilik siyasəti',
      body: `
<p>Bu səhifədə Y Pod-a yazanda məlumatlarınızla nə etdiyimizi sadə dildə izah edirik.</p>

<h2>Biz kimik</h2>
<p>Y Pod Bakıda podkast və video studiyasıdır. Ünvanımız: Zaur Nudirəliyev küçəsi, 34A, Bakı. Əlaqə: WhatsApp və telefon <a href="tel:+994555303532">${PHONE}</a>, Instagram <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a>.</p>

<h2>Hansı məlumatı alırıq</h2>
<p>Bizə yazdığınız və ya müştərimiz kimi verdiyiniz məlumatı:</p>
<ul>
  <li>WhatsApp, Instagram (birbaşa mesajlar və kommentlər) və YouTube kommentlərində bizə yazdığınız mesajlar;</li>
  <li>adınız və ya istifadəçi adınız;</li>
  <li>telefon nömrəniz (WhatsApp-da yazanda);</li>
  <li>rezervasiya məlumatı: çəkilişin günü, saatı, xidmətin növü.</li>
</ul>

<h2>Nə üçün istifadə edirik</h2>
<ul>
  <li>suallarınıza cavab vermək;</li>
  <li>çəkilişi rezerv etmək;</li>
  <li>xidməti göstərmək.</li>
</ul>
<p>Cavab qaralamalarını hazırlamaq üçün süni intellekt xidmətindən (Google Gemini) istifadə edirik. Bu cavablar əməkdaşlarımızın nəzarəti altındadır, qərarları isə insanlar verir.</p>

<h2>Harada saxlanılır</h2>
<p>Məlumat bulud serverlərində (hosting provayderində) saxlanılır və yalnız xidməti göstərmək üçün istifadə olunur. Mesajlarınızı və əlaqə məlumatlarınızı satmırıq və reklam üçün üçüncü tərəflərə ötürmürük.</p>

<h2>Saytın statistikası</h2>
<p>Saytda Google Analytics işləyir. O, hansı səhifələrə baxıldığını, sayta haradan gəlindiyini və əlaqə düymələrinin basılıb-basılmadığını göstərir. Bununla saytı yaxşılaşdırır və reklamlarımızın nəticəsini ölçürük. Google Analytics bunun üçün brauzerinizdə kuki (cookie) saxlayır, brauzerin ayarlarından onu silə və ya bağlaya bilərsiniz. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Google bu məlumatdan necə istifadə edir</a>.</p>

<h2>Nə qədər saxlayırıq</h2>
<p>Xidmət üçün lazım olan müddət ərzində, siz silinməsini istəyənə qədər.</p>

<h2>Hüquqlarınız</h2>
<p>Məlumatınızın silinməsini istəyə bilərsiniz. Necə edəcəyiniz <a href="../data-deletion/">Məlumatın silinməsi</a> səhifəsindədir. Silmə sorğusunu aldıqdan sonra 30 gün ərzində məlumatı silirik.</p>

<h2>Əlaqə</h2>
<p>Suallarınız olsa, <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> və ya telefon (<a href="tel:+994555303532">${PHONE}</a>) ilə yazın, ya da Instagram-da <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a> hesabına mesaj göndərin.</p>

<h2>Dəyişikliklər</h2>
<p>Bu siyasət dəyişsə, yeni versiyanı bu səhifədə yerləşdirib yuxarıdakı yenilənmə tarixini dəyişəcəyik.</p>`,
    },
    deletion: {
      title: 'Məlumatın silinməsi — Y Pod',
      description: 'Y Pod-a yazdığınız mesajların və əlaqə məlumatlarınızın silinməsini necə istəyə bilərsiniz.',
      h1: 'Məlumatın silinməsi',
      body: `
<p>Y Pod-a yazmısınızsa və məlumatlarınızın silinməsini istəyirsinizsə, bunu iki yolla edə bilərsiniz.</p>

<h2>Necə istəmək olar</h2>
<ol>
  <li><strong>Instagram-da:</strong> <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a> hesabına birbaşa mesaj (DM) göndərib «məlumatlarımı silin» yazın.</li>
  <li><strong>WhatsApp və ya telefonla:</strong> <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> ilə ya da <a href="tel:+994555303532">${PHONE}</a> nömrəsinə «məlumatlarımı silin» yazın.</li>
</ol>
<p>Sorğunu hansı hesabdan və ya nömrədən yazmısınızsa, məlumatınızı o hesabla tapırıq. Lazım olsa, sizin olduğunuzu təsdiqləmək üçün qısa sual verə bilərik.</p>

<h2>Nə silinir</h2>
<p>Bizə yazdığınız mesajlar, adınız və ya istifadəçi adınız, telefon nömrəniz və rezervasiya məlumatınız silinir.</p>

<h2>Nə qədər vaxt çəkir</h2>
<p>Sorğunu aldıqdan sonra 30 gün ərzində məlumatınızı silirik.</p>

<p>Məlumatın necə istifadə olunduğu haqqında ətraflı: <a href="../privacy/">Məxfilik siyasəti</a>.</p>`,
    },
  },
  en: {
    locale: 'en_US',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    updated: 'Updated',
    home: 'Home',
    crumbs_aria: 'Breadcrumb',
    book: 'Book now',
    copy: '© 2026 Y Pod. Baku.',
    privacy: {
      title: 'Privacy Policy — Y Pod',
      description: 'How Y Pod uses the messages and contact details you send us, where we store them, and how you can have them deleted.',
      h1: 'Privacy Policy',
      body: `
<p>This page explains in plain language what we do with your information when you contact Y Pod.</p>

<h2>Who we are</h2>
<p>Y Pod is a podcast and video studio in Baku, Azerbaijan. Address: Zaur Nudiraliyev street 34A, Baku. Contact: WhatsApp and phone <a href="tel:+994555303532">${PHONE}</a> (+994 55 530 35 32), Instagram <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a>.</p>

<h2>What information we receive</h2>
<p>Information you send to us or give us as our client:</p>
<ul>
  <li>messages you write to us on WhatsApp, Instagram (direct messages and comments) and in YouTube comments;</li>
  <li>your name or username;</li>
  <li>your phone number (when you write to us on WhatsApp);</li>
  <li>booking details: the date and time of the shoot and the type of service.</li>
</ul>

<h2>What we use it for</h2>
<ul>
  <li>answering your questions;</li>
  <li>booking a shoot;</li>
  <li>providing our service.</li>
</ul>
<p>We use an artificial intelligence service (Google Gemini) to prepare draft replies. Our team oversees these replies, and decisions are made by people.</p>

<h2>Where it is stored</h2>
<p>The information is stored on cloud servers (a hosting provider) and is used only to provide our service. We do not sell your messages or contact details and we do not pass them to third parties for advertising.</p>

<h2>Site statistics</h2>
<p>This site uses Google Analytics. It shows which pages are viewed, where visitors come from and whether the contact buttons are clicked. We use this to improve the site and to measure the results of our ads. Google Analytics stores cookies in your browser for this; you can delete or block them in your browser settings. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses this information</a>.</p>

<h2>How long we keep it</h2>
<p>For as long as it is needed to provide our service, until you ask us to delete it.</p>

<h2>Your rights</h2>
<p>You can ask us to delete your information. How to do it is described on the <a href="../data-deletion/">Data deletion</a> page. After we receive your request, we delete the information within 30 days.</p>

<h2>Contact</h2>
<p>If you have any questions, write to us on <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> or by phone (<a href="tel:+994555303532">${PHONE}</a>), or send a message to <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a> on Instagram.</p>

<h2>Changes</h2>
<p>If this policy changes, we will publish the new version on this page and update the date above.</p>`,
    },
    deletion: {
      title: 'Data deletion — Y Pod',
      description: 'How to ask Y Pod to delete the messages and contact details you have sent us.',
      h1: 'Data deletion',
      body: `
<p>If you have contacted Y Pod and want your information deleted, you can ask in either of two ways.</p>

<h2>How to ask</h2>
<ol>
  <li><strong>On Instagram:</strong> send a direct message (DM) to <a href="${IG}" target="_blank" rel="noopener">@ypod.az</a> saying “delete my data”.</li>
  <li><strong>On WhatsApp or by phone:</strong> write “delete my data” on <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a> or to <a href="tel:+994555303532">${PHONE}</a>.</li>
</ol>
<p>We find your information using the account or number you wrote from. If needed, we may ask a short question to confirm it is you.</p>

<h2>What is deleted</h2>
<p>The messages you sent us, your name or username, your phone number and your booking details.</p>

<h2>How long it takes</h2>
<p>We delete your information within 30 days after receiving your request.</p>

<p>For more about how information is used, see the <a href="../privacy/">Privacy Policy</a>.</p>`,
    },
  },
};

const PAGES = ['privacy', 'deletion'];
const SLUG = { privacy: 'privacy', deletion: 'data-deletion' };
const LANGS = [{ code: 'az', dir: '' }, { code: 'en', dir: 'en/' }];

const fmtDate = (iso, months) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Səhifələri yaradır. Qaytarır: Vite input-ları və sitemap üçün URL-lər. */
export function renderLegal({ siteUrl = '' } = {}) {
  siteUrl = siteUrl.replace(/\/$/, '');
  const pages = [];
  const urls = [];
  for (const lang of LANGS) {
    const T = TEXT[lang.code];
    const labels = LEGAL_LABELS[lang.code];
    const waHref = `${WA}?text=${encodeURIComponent(JSON.parse(readFileSync(resolve(SRC, 'i18n', `${lang.code}.json`), 'utf8')).wa.general)}`;
    for (const key of PAGES) {
      const slug = SLUG[key];
      const p = T[key];
      const root = '../'.repeat(1 + (lang.dir ? 1 : 0));
      const siteRoot = root + lang.dir;
      const url = siteUrl ? `${siteUrl}/${lang.dir}${slug}/` : '';
      const ogImage = siteUrl ? `${siteUrl}/og/og-${lang.code}.jpg` : `${root}og/og-${lang.code}.jpg`;
      const alternates = siteUrl ? LANGS.map(l => ({ code: l.code, url: `${siteUrl}/${l.dir}${slug}/` })) : [];
      const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: p.title, description: p.description, inLanguage: lang.code, ...(url && { url }) };
      const other = key === 'privacy' ? 'deletion' : 'privacy';
      const html = head({ lang: { code: lang.code, locale: T.locale }, title: p.title, description: p.description, url, ogImage, root, alternates, jsonLd, type: 'website' })
        + `
<body>
<header class="nav">
  <div class="wrap nav-in">
    <a class="logo" href="${siteRoot}" aria-label="Y Pod"><span class="logo-dot" aria-hidden="true"></span>Y POD</a>
    <div class="nav-end blog-nav-end">
      <a class="btn btn-p btn-sm" href="${waHref}" target="_blank" rel="noopener">${T.book}</a>
    </div>
  </div>
</header>
<main class="blog">
<article class="wrap post">
    <nav class="crumbs" aria-label="${esc(T.crumbs_aria)}"><a href="${siteRoot}">${T.home}</a></nav>
    <h1 class="hd post-h1">${p.h1}</h1>
    <p class="mut post-meta">${T.updated}: <time datetime="${UPDATED}">${fmtDate(UPDATED, T.months)}</time></p>
    <div class="post-body">${p.body}
    </div>
</article>
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <a class="logo logo-foot" href="${siteRoot}">Y POD</a>
    <span class="mut foot-copy">${T.copy} <a class="foot-blog" href="../${SLUG[other]}/">${labels[other]}</a></span>
  </div>
</footer>
</body>
</html>
`;
      const file = resolve(SRC, lang.dir, slug, 'index.html');
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html);
      pages.push({ name: `legal-${lang.code}-${slug}`, file });
      if (url) urls.push({ loc: url, lastmod: UPDATED, alternates });
    }
  }
  return { pages, urls };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = renderLegal({ siteUrl: process.env.SITE_URL });
  console.log(`Hüquqi səhifələr: ${r.pages.length} yaradıldı`);
}
