// Google Analytics 4: ziyarətlər və əlaqə düymələrinin kliki (reklamın müraciət gətirib-gətirmədiyini ölçmək üçün).
// Kod CONFIG.ga4Id-dədir; boşdursa və ya sayt lokal açılıbsa heç nə yüklənmir.
import { CONFIG } from './config.js';

// Hadisə adları Analytics-də «əsas hadisə» kimi işarələnir: adını dəyişsən, orada da dəyiş.
const EVENTS = [
  [/^https:\/\/wa\.me\//, 'click_whatsapp'],
  [/^tel:/, 'click_phone'],
  [/^https:\/\/ig\.me\//, 'click_instagram'],
  [/^https:\/\/(www\.)?instagram\.com\//, 'open_instagram_profile'],
  [/^https:\/\/(maps\.google\.com|www\.google\.com\/maps|waze\.com)\//, 'click_directions'],
];
export const contactEvent = href => EVENTS.find(([re]) => re.test(href || ''))?.[1] ?? null;

// Saytda kuki pəncərəsi yoxdur, ona görə razılıq tələb edən ölkələrdə kuki yazılmır
const CONSENT_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];

function init(id) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  const gtag = window.gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: CONSENT_REGIONS });
  gtag('js', new Date());
  gtag('config', id);

  document.addEventListener('click', e => {
    const name = contactEvent(e.target.closest?.('a[href]')?.getAttribute('href'));
    if (name) gtag('event', name);
  }, { capture: true });

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);
}

if (typeof document !== 'undefined' && CONFIG.ga4Id && !['localhost', '127.0.0.1'].includes(location.hostname)) init(CONFIG.ga4Id);
