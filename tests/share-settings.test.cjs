const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const share = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/share-settings.js'), 'utf8') + '\nShareSettings', { URL, URLSearchParams });
const plain = value => JSON.parse(JSON.stringify(value));

test('share links include only the seven numeric controls', () => {
  const values = { 'slider-thesis': 80, 'slider-systems': 90, 'slider-multimodal': 75, 'slider-faculty': 85, 'slider-leadership': 15, 'experience-influence': 35, 'industry-comp': 205000, 'profile-name': 'PRIVATE NAME', 'profile-history': 'PRIVATE PDF', 'planning-age': 60, 'planning-end-age': 65, notes: 'PRIVATE NOTE' };
  const url = share.url('https://user:secret@example.test/renamed-project/index.html?email=PRIVATE#notes=PRIVATE', values);
  assert.equal(url.origin, 'https://example.test');
  assert.equal(url.pathname, '/renamed-project/index.html');
  assert.equal(url.search, ''); assert.equal(url.username, ''); assert.equal(url.password, '');
  assert.equal(url.hash, '#velocity=80&leverage=90&applied=75&frontier=85&research=15&experience=35&comp=205000');
  assert.ok(!url.href.includes('PRIVATE'));
  assert.equal(Object.keys(share.parse(url.hash)).length, 7);
});

test('numeric bounds are clamped and values align to slider steps', () => {
  assert.deepEqual(plain(share.parse('#velocity=-10&leverage=200&applied=62.6&frontier=0&research=100&experience=99&comp=999999')), {
    'slider-thesis': 0, 'slider-systems': 100, 'slider-multimodal': 63, 'slider-faculty': 0, 'slider-leadership': 100, 'experience-influence': 50, 'industry-comp': 500000
  });
  assert.equal(share.parse('#comp=-1')['industry-comp'], 80000);
});

test('decimal compensation and experience round within bounds', () => {
  const values = share.parse('#experience=12&comp=173000');
  assert.equal(values['experience-influence'], 10);
  assert.equal(values['industry-comp'], 175000);
});

test('invalid, duplicated and unknown fields cannot hydrate anything', () => {
  for (const raw of ['NaN', 'Infinity', '1e9', '0x20', '', ' ', '<script>', '9'.repeat(400)]) {
    assert.deepEqual(plain(share.parse('#velocity=' + encodeURIComponent(raw))), {});
  }
  assert.deepEqual(plain(share.parse('#velocity=10&velocity=90&profile-name=PRIVATE&__proto__=90')), {});
  assert.deepEqual(plain(share.parse('#' + 'x'.repeat(2048))), {});
});

test('partial hashes hydrate only valid allowlisted fields', () => {
  assert.deepEqual(plain(share.parse('#velocity=27&comp=invalid&note=PRIVATE')), { 'slider-thesis': 27 });
  assert.deepEqual(plain(share.parse('#conceptual-model')), {});
});

test('serializer drops unsupported and invalid inputs', () => {
  const result = share.url('https://example.test/a/', { 'slider-thesis': '100<script>', 'industry-comp': Infinity, 'profile-history': 'PRIVATE' });
  assert.equal(result.href, 'https://example.test/a/');
});
