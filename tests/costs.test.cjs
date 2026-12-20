const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
// Exercise the shipped calculator without the browser UI or a duplicate formula.
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const start = html.indexOf('    const costInputs =');
const end = html.indexOf('    function currentCosts()', start);
assert.ok(start >= 0 && end > start);
const model = vm.runInNewContext(html.slice(start, end) + '\n({ calculateCosts, costReferenceRanges })');
const costs = (comp = 180000, mode = 'fulltime', year = '2025', band = 'standard', quarters = 6, rate = 227, pace = 6) => model.calculateCosts(comp, mode, year, band, quarters, rate, pace);

test('Stanford published-rate reference and default scenario at $180k', () => {
  const result = costs();
  assert.equal(result.stanfordTuitionLow, 112810);
  assert.equal(result.stanfordTuitionHigh, 139434);
  assert.equal(result.stanfordTotalLow, 472810);
  assert.equal(result.stanfordTotalHigh, 499434);
  assert.equal(result.stanfordTuition, 135372);
  assert.equal(result.stanfordForegone, 360000);
  assert.equal(result.stanfordTotal, 495372);
});

test('Stanford selected year, unit band and quarter count remain effective', () => {
  assert.equal(costs(180000, 'fulltime', '2026', 'standard', 5).stanfordTotal, 476195);
  assert.equal(costs(180000, 'fulltime', '2025', 'reduced', 3).stanfordTotal, 403980);
  assert.equal(costs(180000, 'fulltime', '2026', 'reduced', 6).stanfordTotal, 450600);
});

test('MIT subtracts five years of stipend from foregone pay without adding covered tuition', () => {
  const result = costs();
  assert.equal(result.mitForegone, 900000);
  assert.equal(result.mitCostLow, 618300);
  assert.equal(result.mitCostHigh, 643870);
  assert.equal((result.mitCostLow + result.mitCostHigh) / 2, 631085);
});

test('all six OMSCS residency and pace scenarios reproduce published-rate totals', () => {
  for (const [rate, low, high] of [[227, 8930, 9465], [236, 9200, 9735], [248, 9560, 10095]]) {
    const slower = costs(180000, 'fulltime', '2025', 'standard', 6, rate, 3);
    const faster = costs(180000, 'fulltime', '2025', 'standard', 6, rate, 6);
    assert.equal(slower.omscsTotal, low); assert.equal(slower.terms, 10);
    assert.equal(faster.omscsTotal, high); assert.equal(faster.terms, 5);
  }
});

test('compensation moves full-time costs while working-study costs stay constant', () => {
  const low = costs(80000, 'hcp'), high = costs(350000, 'hcp');
  assert.equal(low.stanfordTotal, 75000); assert.equal(high.stanfordTotal, 75000);
  assert.equal(high.stanfordForegone, 0);
  assert.equal(high.omscsTotal, low.omscsTotal);
  assert.equal(high.mitCostLow - low.mitCostLow, 1350000);
  assert.equal(high.mitCostHigh - low.mitCostHigh, 1350000);
  assert.equal(high.stanfordTotalLow - low.stanfordTotalLow, 540000);
});
