import { defineConfig } from 'vite';
import { resolve, relative } from 'node:path';
import { renderPages } from './scripts/render-pages.mjs';
import { sitemapXml, robotsTxt } from './scripts/seo-files.mjs';
import { renderBlog } from './scripts/render-blog.mjs';
import { renderLegal } from './scripts/render-legal.mjs';
import { renderBooking } from './scripts/render-booking.mjs';

// Bloq: yalnız tarixi gəlmiş yazılar (Bakı vaxtı). BLOG_DRAFTS=1 → hamısı (lokal baxış üçün).
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');
const BLOG_OPTS = { siteUrl: SITE_URL, drafts: process.env.BLOG_DRAFTS === '1' };
const blog = renderBlog(BLOG_OPTS);
const legal = renderLegal({ siteUrl: SITE_URL });
const booking = renderBooking({ siteUrl: SITE_URL });

// Template və tərcümələr dəyişəndə dil səhifələrini yenidən yaradır
function i18nPages() {
  return {
    name: 'ypod-i18n-pages',
    config() { renderPages(); },
    configureServer(server) {
      const watched = [resolve('src/template.html'), resolve('src/i18n'), resolve('content/blog')];
      server.watcher.add(watched);
      server.watcher.on('change', file => {
        if (file.endsWith('template.html') || file.includes('/i18n/') || file.includes('/content/blog/')) {
          try { renderBlog(BLOG_OPTS); renderPages(); renderBooking({ siteUrl: SITE_URL }); } catch (e) { console.error(e.message); }
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

// Animasiya chunk-larının yollarını HTML-ə yazır (<meta name="ypod-lazy">): main.js onları boş vaxtda əvvəlcədən endirir.
// "3d:" ilə başlayanlar yalnız 3D-li cihazda lazımdır. Yollar səhifəyə nisbidir (en/, ru/ → ../assets/...).
function lazyChunks() {
  const groups = [
    ['3d', ['/src/js/hero3d.js']],
    ['', ['/src/js/services.js', '/gsap/index.js', '/gsap/ScrollTrigger.js', '/gsap/ScrollToPlugin.js']],
  ];
  return {
    name: 'ypod-lazy-chunks',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle, filename }) {
        // Bloq, hüquqi və rezervasiya səhifələrində animasiya skripti yoxdur
        if (!bundle || /\/(blog|privacy|data-deletion|booking)\//.test(filename)) return html;
        const chunks = Object.values(bundle).filter(c => c.type === 'chunk');
        const seen = new Set();
        const out = [];
        const add = (prefix, c) => {
          if (!c || c.isEntry || seen.has(c.fileName)) return;
          seen.add(c.fileName);
          c.imports.forEach(f => add(prefix, bundle[f]));
          out.push(prefix + c.fileName);
        };
        // Ümumi chunk-lar əvvəl: 3D-nin asılılıqları (gsap) "3d:" kimi işarələnməsin
        for (const [tag, ids] of [...groups].reverse()) {
          for (const id of ids) add(tag ? tag + ':' : '', chunks.find(c => c.facadeModuleId?.endsWith(id)));
        }
        const up = '../'.repeat(relative(resolve('src'), filename).split('/').length - 1);
        const content = out.map(f => f.replace(/^(3d:)?/, `$1${up}`)).join(' ');
        return [{ tag: 'meta', attrs: { name: 'ypod-lazy', content }, injectTo: 'head' }];
      },
    },
  };
}

// sitemap.xml + robots.txt: yalnız SITE_URL təyin olunanda (CI). Lokal build-də sitemap yoxdur, robots.txt-də Sitemap sətri yoxdur.
function seoFiles() {
  return {
    name: 'ypod-seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(SITE_URL) });
      if (SITE_URL) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(SITE_URL, [...blog.urls, ...legal.urls, ...booking.urls]) });
    },
  };
}

export default defineConfig({
  root: 'src',
  publicDir: resolve('public'),
  // Nisbi yollar: sayt həm github.io/<repo>/ altında, həm də öz domenində işləsin
  base: './',
  plugins: [i18nPages(), lazyChunks(), seoFiles()],
  build: {
    outDir: resolve('dist'),
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: {
      input: {
        az: resolve('src/index.html'),
        en: resolve('src/en/index.html'),
        ru: resolve('src/ru/index.html'),
        tr: resolve('src/tr/index.html'),
        ...Object.fromEntries([...blog.pages, ...legal.pages, ...booking.pages].map(p => [p.name, p.file])),
      },
    },
  },
  server: { port: 5181 },
});
