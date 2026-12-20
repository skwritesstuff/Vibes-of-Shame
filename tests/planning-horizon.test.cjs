const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/planning-horizon.js'), 'utf8') + '\nPlanningHorizon');
const fulltime = [{ name: 'Full-time scenario', years: 2, cost: 495372 }];

test('no age or endpoint is assumed', () => {
  assert.equal(model.evaluate('', '', fulltime).status, 'empty');
  assert.equal(model.evaluate('40', '', fulltime).status, 'incomplete');
  assert.equal(model.evaluate('', '65', fulltime).status, 'incomplete');
});

test('a chosen age horizon produces inspectable completion and break-even math', () => {
  const result = model.evaluate('40', '65', fulltime);
  assert.equal(result.status, 'ready'); assert.equal(result.horizon, 25);
  assert.equal(result.rows[0].completionAge, 42); assert.equal(result.rows[0].earningYears, 23);
  assert.equal(result.rows[0].annualUplift, 495372 / 23);
});

test('a shorter horizon changes recovery arithmetic, not an eligibility judgment', () => {
  const result = model.evaluate('60', '65', fulltime);
  assert.equal(result.status, 'ready'); assert.equal(result.rows[0].earningYears, 3);
  assert.equal(result.rows[0].annualUplift, 165124);
  assert.equal(Object.hasOwn(result, 'eligible'), false);
  assert.equal(Object.hasOwn(result, 'fit'), false);
});

test('study finishing at or beyond the endpoint cannot divide by zero', () => {
  for (const endpoint of ['61', '62']) {
    const row = model.evaluate('60', endpoint, fulltime).rows[0];
    assert.equal(row.earningYears, 0); assert.equal(row.annualUplift, null);
  }
});

test('invalid or reversed ages never produce stale plausible results', () => {
  for (const [age, endpoint] of [['-1','65'], ['40.5','65'], ['NaN','65'], ['40','Infinity'], ['40','1e2'], ['40','121'], ['65','65'], ['70','65']]) {
    const result = model.evaluate(age, endpoint, fulltime);
    assert.equal(result.status, 'invalid'); assert.equal(result.rows.length, 0);
  }
});

test('fractional study duration and invalid cost inputs are handled explicitly', () => {
  const row = model.evaluate('40', '65', [{ name: 'Working study', years: 2.5, cost: 9465 }]).rows[0];
  assert.equal(row.completionAge, 42.5); assert.equal(row.annualUplift, 9465 / 22.5);
  for (const scenario of [{ years: 0, cost: 1 }, { years: 2, cost: -1 }, { years: NaN, cost: 1 }, { years: 2, cost: Infinity }]) {
    assert.equal(model.evaluate('40', '65', [scenario]).status, 'invalid-costs');
  }
});
