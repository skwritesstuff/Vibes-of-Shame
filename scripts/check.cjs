const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const vendors = require('./vendor.cjs');

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    const name = path.join(dir, item.name);
    return item.isDirectory() ? files(name) : [name];
  });
}
const scripts = [...files('assets'), ...files('scripts'), ...files('tests'), 'tailwind.config.cjs', 'playwright.config.cjs'].filter(file => /\.(?:js|cjs|mjs)$/.test(file));
for (const file of scripts) execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
const html = fs.readFileSync('index.html', 'utf8');
for (const tag of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  assert.match(tag[1], /src="\.\/assets\/[^"]+\.js"/);
  assert.equal(tag[2].trim(), '', 'Inline executable scripts are forbidden.');
}
assert.doesNotMatch(html, /<style\b|\sstyle\s*=|\son\w+\s*=/i, 'Inline styles and event handlers are forbidden.');
const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
for (const directive of ["default-src 'none'", "script-src 'self'", "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'", "connect-src 'none'", "worker-src 'self'", "object-src 'none'", "frame-src 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(policy.split('; ').includes(directive), directive);
assert.doesNotMatch(policy, /unsafe-|https?:|\*/);
assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<link'), 'Policy must precede resource loads.');
for (const file of ['index.html', ...files('assets').filter(file => /\.(?:js|mjs)$/.test(file))]) {
  assert.ok(!fs.readFileSync(file, 'utf8').includes('inner' + 'HTML'), `HTML parsing sink in ${file}`);
}
for (const match of html.matchAll(/<(script|img|link)\b[^>]*\b(?:src|href)="([^"]+)"/gi)) {
  if (match[1] === 'link' && /\brel="canonical"/.test(match[0])) continue;
  assert.match(match[2], /^(?:\.\/)?assets\//, `Nonlocal runtime asset: ${match[2]}`);
  assert.ok(fs.existsSync(match[2]), `Missing asset: ${match[2]}`);
}
for (const match of fs.readFileSync('assets/site.css', 'utf8').matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
  assert.match(match[1], /^(?:\.\/)?vendor\//, `Nonlocal CSS asset: ${match[1]}`);
  assert.ok(fs.existsSync(path.join('assets', match[1])), match[1]);
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate DOM IDs.');
for (const [source, destination] of vendors) assert.deepEqual(fs.readFileSync(path.join('assets/vendor', destination)), fs.readFileSync(path.join('node_modules', source)), `Vendor mismatch: ${destination}`);
const app = fs.readFileSync('assets/app.js', 'utf8');
for (const guard of ['file.size > 5 * 1024 * 1024', 'pdf.numPages > 25', 'result.text.length > 20000', 'isEvalSupported: false', 'enableXfa: false']) assert.ok(app.includes(guard), `Missing PDF/input guard: ${guard}`);
assert.deepEqual(fs.readFileSync('dist/index.html'), fs.readFileSync('index.html'));
assert.deepEqual(fs.readdirSync('dist').sort(), ['.nojekyll', 'assets', 'index.html', 'robots.txt', 'sitemap.xml']);
for (const filename of ['robots.txt', 'sitemap.xml']) assert.deepEqual(fs.readFileSync('dist/' + filename), fs.readFileSync(filename));
assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
assert.match(html, /rel="canonical" href="https:\/\/skwritesstuff\.github\.io\/school-or-work\/"/);
console.log(`Checked ${scripts.length} scripts, strict CSP, local asset paths, unique IDs, vendor bytes, and PDF guards.`);
