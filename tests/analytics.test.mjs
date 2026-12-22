import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contactEvent } from '../src/js/analytics.js';
import { CONFIG } from '../src/js/config.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('əlaqə linkləri düzgün hadisəyə çevrilir', () => {
  assert.equal(contactEvent(`https://wa.me/${CONFIG.waNumber}?text=Salam`), 'click_whatsapp');
  assert.equal(contactEvent(`tel:${CONFIG.phone}`), 'click_phone');
  assert.equal(contactEvent('https://ig.me/m/ypod.az'), 'click_instagram');
  assert.equal(contactEvent('https://www.instagram.com/ypod.az/'), 'open_instagram_profile');
  assert.equal(contactEvent(CONFIG.mapsUrl), 'click_directions');
  assert.equal(contactEvent(CONFIG.wazeUrl), 'click_directions');
});

test('adi linklər sayılmır', () => {
  for (const h of ['#qiymetler', '../blog/', 'https://ypodaz.github.io/en/', '', null]) assert.equal(contactEvent(h), null);
});

test('sayğac bütün səhifə növlərinə qoşulub', () => {
  assert.ok(read('src/template.html').includes('src="{{ROOT}}js/analytics.js"'));
  assert.ok(read('scripts/render-blog.mjs').includes('src="${root}js/analytics.js"')); // head(): bloq + məxfilik səhifələri
});

test('sayğac qoşulubsa, məxfilik səhifəsində yazılıb', () => {
  const legal = read('scripts/render-legal.mjs');
  assert.equal(legal.split('https://policies.google.com/technologies/partner-sites').length - 1, 2); // az + en
});
