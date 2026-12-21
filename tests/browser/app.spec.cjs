const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

// Synthetic, text-only fixture. No visitor or builder profile data enters CI.
function profilePdf(pageCount = 1, lines = ['Experience', 'Example Systems', 'Enterprise Account Executive', 'Closed complex enterprise sales.', 'Education', 'Example University']) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${Array.from({ length: pageCount }, (_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pageCount} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  for (let i = 0; i < pageCount; i++) {
    const content = 'BT /F1 12 Tf 50 740 Td ' + lines.map((line, j) => `${j ? '0 -18 Td ' : ''}(${line.replace(/[\\()]/g, '\\$&')}) Tj`).join(' ') + ' ET';
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`);
    objects.push(`<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`);
  }
  let pdf = '%PDF-1.4\n'; const offsets = [0];
  objects.forEach((object, i) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${i + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.slice(1).map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

test.beforeEach(async ({ page }) => {
  page.audit = { errors: [], failures: [], external: [], writes: [] };
  page.on('pageerror', error => page.audit.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') page.audit.errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) page.audit.failures.push(response.url()); });
  page.on('request', request => {
    if (new URL(request.url()).origin !== new URL(process.env.CHECK_URL || 'http://127.0.0.1:8765').origin) page.audit.external.push(request.url());
    if (request.method() !== 'GET') page.audit.writes.push(request.method() + ' ' + request.url());
  });
  await page.addInitScript(() => {
    window.cspViolations = [];
    document.addEventListener('securitypolicyviolation', event => window.cspViolations.push({ directive: event.effectiveDirective, blocked: event.blockedURI }));
  });
  await page.goto('./', { waitUntil: 'networkidle' });
});

test.afterEach(async ({ page }, info) => {
  const negative = info.title === 'CSP blocks inline scripts and external requests';
  expect(page.audit.errors.filter(error => !(negative && /Content Security Policy|content security policy/i.test(error)))).toEqual([]);
  expect(page.audit.failures).toEqual([]);
  expect(page.audit.writes).toEqual([]);
  if (!negative) {
    expect(page.audit.external).toEqual([]);
    expect(await page.evaluate(() => window.cspViolations)).toEqual([]);
  }
});

test('local assets, fonts, charts, title, DOM references and social preview load', async ({ page }) => {
  await expect(page).toHaveTitle('AI Path | School or Work?');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'AI Path | School or Work?');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', 'AI Path | School or Work?');
  await expect(page.locator('#background-details')).not.toHaveAttribute('open');
  expect(await page.evaluate(() => [Chart.version, !!radarAuditChart, typeof lucide.createIcons])).toEqual(['4.4.1', true, 'function']);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter(font => font.status === 'loaded').length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => new Promise(resolve => {
    const image = new Image(); image.onload = () => resolve([image.naturalWidth, image.naturalHeight]); image.onerror = () => resolve([]); image.src = './assets/og-preview.png';
  }))).toEqual([1200, 630]);
  const source = (await Promise.all(['app', 'experience-ui', 'planning-horizon'].map(file => fs.readFile(path.join('assets', file + '.js'), 'utf8')))).join('\n');
  const ids = [...source.matchAll(/byId\('([^']+)'\)/g)].map(match => match[1]);
  expect(await page.evaluate(ids => ids.filter(id => !document.getElementById(id)), ids)).toEqual([]);
  expect(await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(el => el.id); return ids.length - new Set(ids).size; })).toBe(0);
  await expect(page.locator('main')).toHaveCount(1);
  for (const [name, url] of [
    ['Standalone Token Pruning Sandbox →', 'https://skwritesstuff.github.io/token-pruning-sandbox/'],
    ['Decided on grad school? Open the free AI Grad Admissions Planner →', 'https://skwritesstuff.github.io/ai-grad-planner/']
  ]) {
    const link = page.locator('footer').getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', url);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await page.locator('#btn-schedule-briefing').click(); await expect(page.locator('#modal-schedule')).toBeVisible();
  await page.locator('#modal-note-input').fill('Private scratchpad note.'); await page.locator('#btn-modal-send').click();
  await expect(page.locator('#modal-note-input')).toHaveValue('Private scratchpad note.');
  await page.locator('#btn-open-guide').click(); await expect(page.locator('#modal-guide')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#modal-guide')).toBeHidden();
});

test('ranking, cost math, age horizon and mobile controls remain functional', async ({ page }) => {
  await page.locator('#btn-builder-priorities').click(); await expect(page.locator('#hero-verdict-title')).toContainText('AI solutions vendor');
  await page.locator('#btn-postgraduate-priorities').click(); await expect(page.locator('#hero-verdict-title')).toContainText('Research-oriented master’s');
  const ranking = await page.evaluate(() => rankPaths(getPriorities()));
  await page.locator('[data-tab="tab-schools"]').click();
  await expect(page.getByLabel('Example annual comp (adjust to yours)', { exact: true })).toHaveValue('325000');
  await expect(page.locator('#industry-comp')).toHaveAttribute('min', '80000');
  await expect(page.locator('#industry-comp')).toHaveAttribute('max', '500000');
  await expect(page.locator('#industry-comp')).toHaveAttribute('step', '5000');
  await expect(page.locator('#industry-comp-help')).toHaveText('Default: Senior / Enterprise ($325k/yr benchmark) — pick a career tier or drag to your target comp');
  await expect(page.locator('[data-comp]')).toHaveCount(4);
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-comp="325000"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-comp="325000"]')).toHaveCSS('background-color', 'rgb(103, 232, 249)');
  await expect(page.locator('#compensation-sources')).not.toHaveAttribute('open');
  await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$785,372'); await expect(page.locator('#mit-opportunity-cost')).toHaveText('$1,343,300–$1,368,870');
  for (const [comp, stanford, mit] of [
    ['140000', '$415,372', '$418,300–$443,870'],
    ['220000', '$575,372', '$818,300–$843,870'],
    ['325000', '$785,372', '$1,343,300–$1,368,870'],
    ['450000', '$1,035,372', '$1,968,300–$1,993,870']
  ]) {
    await page.locator(`[data-comp="${comp}"]`).click();
    await expect(page.locator('#industry-comp')).toHaveValue(comp);
    await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(1);
    await expect(page.locator(`[data-comp="${comp}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#industry-comp-value')).toHaveText(Number(comp).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) + ' / year');
    await expect(page.locator('#stanford-opportunity-cost')).toHaveText(stanford);
    await expect(page.locator('#mit-opportunity-cost')).toHaveText(mit);
    await expect(page.locator('#omscs-opportunity-cost')).toHaveText('$9,465');
    await page.locator('#stanford-mode').selectOption('hcp');
    await expect(page.locator('#stanford-opportunity-cost')).toHaveText('≈ $75,000');
    await expect(page.locator('#stanford-cost-formula')).toContainText('$0 foregone comp');
    await page.locator('#stanford-mode').selectOption('fulltime');
  }
  await expect(page.locator('#lower-cost-comparison')).not.toHaveAttribute('open');
  await page.locator('#industry-comp').fill('500000'); await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$1,135,372'); await expect(page.locator('#mit-opportunity-cost')).toHaveText('$2,218,300–$2,243,870');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(0);
  expect(await page.evaluate(() => currentShareUrl().hash)).toContain('comp=500000');
  await page.locator('[data-comp="325000"]').click();
  await page.locator('#industry-comp').focus(); await page.keyboard.press('ArrowRight');
  await expect(page.locator('#industry-comp')).toHaveValue('330000');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$795,372');
  await expect(page.locator('#mit-opportunity-cost')).toHaveText('$1,368,300–$1,393,870');
  expect(await page.evaluate(() => currentShareUrl().hash)).toContain('comp=330000');
  await page.locator('#industry-comp').fill('220000');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-comp="220000"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$575,372');
  await page.locator('[data-comp="325000"]').click();
  await page.locator('#stanford-quarters').fill('5'); await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$762,810');
  await page.locator('#stanford-year').selectOption('2026'); await page.locator('#stanford-quarters').fill('6');
  await expect(page.locator('#stanford-opportunity-cost')).toHaveText('$789,434');
  await expect(page.locator('#stanford-reference-range')).toContainText('$762,810–$789,434');
  await page.locator('#stanford-year').selectOption('2025');
  await page.locator('#lower-cost-comparison > summary').click();
  for (const [rate, pace, total] of [['227', '3', '$8,930'], ['227', '6', '$9,465'], ['236', '3', '$9,200'], ['236', '6', '$9,735'], ['248', '3', '$9,560'], ['248', '6', '$10,095']]) {
    await page.locator('#omscs-residency').selectOption(rate); await page.locator('#omscs-pace').selectOption(pace);
    await expect(page.locator('#omscs-opportunity-cost')).toHaveText(total);
    await expect(page.locator('#omscs-cost-formula')).toContainText('$0 foregone comp');
  }
  await page.locator('#time-horizon > summary').click(); await page.locator('#planning-age').fill('40'); await page.locator('#planning-end-age').fill('65');
  expect(await page.evaluate(() => currentPlanningHorizon().rows[0].annualUplift)).toBe(785372 / 23);
  expect(await page.evaluate(() => rankPaths(getPriorities()))).toEqual(ranking);
  await page.locator('#planning-end-age').fill('39'); await expect(page.locator('#planning-results')).toBeHidden();
  await page.locator('#stanford-quarters').fill('0'); await expect(page.locator('#stanford-opportunity-cost')).toHaveText('Enter 3–6 quarters');
  await page.locator('#stanford-mode').selectOption('hcp'); await expect(page.locator('#stanford-opportunity-cost')).toHaveText('≈ $75,000');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#compensation-sources > summary').click();
  await expect(page.locator('#compensation-sources a')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const tab of ['tab-narrative', 'tab-sop', 'tab-outreach', 'tab-roadmap']) { await page.locator(`[data-tab="${tab}"]`).click(); await expect(page.locator('#' + tab)).toBeVisible(); }
  await page.locator('#m1').check(); await expect(page.locator('#roadmap-progress-text')).not.toHaveText('0%');
});

test('PDF and text import stay local, preserve validation and render input as text', async ({ page }) => {
  await page.locator('#background-details > summary').click();
  await page.locator('#profile-import').setInputFiles({ name: 'profile.pdf', mimeType: 'application/pdf', buffer: profilePdf() });
  await expect(page.locator('#profile-import-status')).toContainText('Employment section imported locally');
  const history = await page.locator('#profile-history').inputValue();
  expect(history).toContain('Example Systems'); expect(history).not.toContain('Example University');
  page.on('dialog', dialog => dialog.accept());
  const cases = [
    ['large.txt', Buffer.alloc(5 * 1024 * 1024 + 1), /smaller than 5 MB/],
    ['unsupported.html', Buffer.from('no'), /Choose a profile PDF or a .txt/],
    ['long.txt', Buffer.from('x'.repeat(20001)), /20,000 characters/],
    ['broken.pdf', Buffer.from('broken'), /Invalid PDF/],
    ['long.pdf', profilePdf(26), /25 pages/],
    ['blank.pdf', profilePdf(1, []), /No readable text/]
  ];
  for (const [name, buffer, message] of cases) {
    await page.locator('#profile-import').setInputFiles({ name, mimeType: name.endsWith('.pdf') ? 'application/pdf' : 'text/plain', buffer });
    await expect(page.locator('#profile-import-status')).toContainText(message);
    await expect(page.locator('#profile-history')).toHaveValue(history);
    await expect(page.locator('#profile-import')).toBeEnabled();
  }
  const payload = 'Enterprise Account Executive\n<img src=x onerror="window.inputExecuted=true">\nClosed complex enterprise deals.';
  await page.locator('#profile-import').setInputFiles({ name: 'history.txt', mimeType: 'text/plain', buffer: Buffer.from(payload) });
  await expect(page.locator('#profile-history')).toHaveValue(payload);
  await page.locator('#btn-assess-history').click(); await expect(page.locator('#experience-rating-commercial')).toBeVisible();
  expect(await page.evaluate(() => window.inputExecuted)).toBeUndefined();
  await page.reload({ waitUntil: 'networkidle' }); await expect(page.locator('#profile-history')).toHaveValue('');
});

test('public summary excludes private fields while local export retains visitor notes', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#btn-copy-result-summary').click();
  const original = await page.evaluate(() => navigator.clipboard.readText());
  expect(original.split('\n')).toHaveLength(3);
  await page.locator('#background-details > summary').click();
  await page.locator('#profile-name').fill('PRIVATE_NAME'); await page.locator('#profile-linkedin').fill('https://www.linkedin.com/in/PRIVATE_URL');
  await page.locator('#profile-import').setInputFiles({ name: 'profile.pdf', mimeType: 'application/pdf', buffer: profilePdf(1, ['Experience', 'PRIVATE_PDF', 'Enterprise Account Executive']) });
  await expect(page.locator('#profile-history')).toHaveValue(/PRIVATE_PDF/);
  await page.locator('#btn-assess-history').click(); await page.locator('#experience-note-commercial').fill('PRIVATE_EVIDENCE'); await page.locator('#btn-apply-assessment').click();
  await page.evaluate(() => { document.getElementById('modal-note-input').value = 'PRIVATE_NOTE'; history.replaceState(null, '', '?private=PRIVATE_QUERY#private=PRIVATE_HASH'); });
  await page.locator('[data-tab="tab-schools"]').click(); await page.locator('#time-horizon > summary').click(); await page.locator('#planning-age').fill('40'); await page.locator('#planning-end-age').fill('65');
  await page.locator('[data-tab="tab-readiness"]').click(); await page.locator('#btn-copy-result-summary').click();
  const summary = await page.evaluate(() => navigator.clipboard.readText()); expect(summary).toBe(original); expect(summary).not.toContain('PRIVATE');
  const shared = new URL(summary.split('\n')[2].split(': ').slice(1).join(': ')); expect(shared.search).toBe(''); expect([...shared.hash.matchAll(/=/g)]).toHaveLength(7);
  await page.locator('[data-tab="tab-sop"]').click(); const download = page.waitForEvent('download'); await page.locator('#btn-export-sop-markdown').click();
  const brief = await fs.readFile(await (await download).path(), 'utf8'); expect(brief).toContain('PRIVATE_NAME'); expect(brief).toContain('PRIVATE_PDF'); expect(brief).toContain('PRIVATE_NOTE'); expect(brief).toContain('Current age: 40');
  await page.locator('[data-tab="tab-readiness"]').click();
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('Blocked'); } } }); document.execCommand = () => false; });
  await page.locator('#btn-copy-result-summary').click(); await expect(page.locator('#result-summary-text')).toHaveValue(original);
});

test('numeric links clamp inputs and never hydrate private fields', async ({ page }) => {
  await page.goto('./#velocity=-99&leverage=999&applied=60&frontier=70&research=100&experience=99&comp=999999&profile-name=PRIVATE');
  await expect(page.locator('#slider-thesis')).toHaveValue('0'); await expect(page.locator('#slider-systems')).toHaveValue('100'); await expect(page.locator('#experience-influence')).toHaveValue('50'); await expect(page.locator('#industry-comp')).toHaveValue('500000'); await expect(page.locator('#profile-name')).toHaveValue('');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(0);
  await page.goto('./#comp=450000');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-comp="450000"]')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => { location.hash = 'comp=330000'; });
  await expect(page.locator('#industry-comp')).toHaveValue('330000');
  await expect(page.locator('[data-comp][aria-pressed="true"]')).toHaveCount(0);
  for (const key of ['thesis', 'systems', 'multimodal', 'faculty', 'leadership']) await page.locator('#slider-' + key).fill('0');
  expect(await page.evaluate(() => buildResultSummary())).toContain('Unranked');
  expect(await page.evaluate(() => buildResultSummary())).not.toMatch(/NaN|Infinity/);
});

test('CSP blocks inline scripts and external requests', async ({ page }) => {
  let escaped = false;
  await page.route('https://example.invalid/**', route => { escaped = true; return route.abort(); });
  const blocked = await page.evaluate(async () => {
    const inline = document.createElement('script'); inline.textContent = 'window.inlineExecuted = true'; document.body.appendChild(inline);
    const external = document.createElement('script'); external.src = 'https://example.invalid/script.js'; document.body.appendChild(external);
    try { await fetch('https://example.invalid/no-private-data'); return false; } catch { return true; }
  });
  expect(blocked).toBe(true);
  expect(await page.evaluate(() => window.inlineExecuted)).toBeUndefined();
  await expect.poll(async () => (await page.evaluate(() => window.cspViolations)).map(event => event.directive)).toEqual(expect.arrayContaining(['script-src-elem', 'connect-src']));
  expect(escaped).toBe(false);
});
