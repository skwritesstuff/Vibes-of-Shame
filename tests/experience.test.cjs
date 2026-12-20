const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/experience.js'), 'utf8') + '\nExperienceAssessment');

test('identity, dates and employer names alone supply no evidence', () => {
  const result = model.analyze('Casey Example\nMicrosoft\nExample AI\n1980–2026');
  assert.ok(result.every(item => item.value === null && item.evidence.length === 0));
});

test('negative and aspirational statements do not become experience', () => {
  const result = model.analyze('No AI project experience. I want to run experiments. Seeking a sales role.');
  assert.ok(result.every(item => item.value === null));
});

test('sales evidence does not confer research or technical credentials', () => {
  const result = model.analyze('Enterprise Account Executive\nClosed enterprise deals.');
  assert.equal(result[0].value, 70);
  assert.equal(result[0].evidence[0], 'Enterprise Account Executive');
  assert.ok(result.slice(1).every(item => item.value === null));
});

test('repeated keywords cannot inflate a suggested rating', () => {
  const result = model.analyze('Enterprise sales\n'.repeat(50));
  assert.equal(result[0].value, 70);
  assert.equal(result[0].evidence.length, 3);
});

test('AI needs work context, not an isolated keyword', () => {
  assert.equal(model.analyze('AI')[2].value, null);
  assert.equal(model.analyze('Led AI evaluations with customers.')[2].value, 70);
});

test('all-unknown history is neutral with zero known coverage', () => {
  for (const key of Object.keys(model.weights)) {
    const result = model.alignment(key, model.analyze(''));
    assert.equal(result.score, 50);
    assert.equal(result.coverage, 0);
  }
});

test('confirmed commercial ownership has different effects across paths', () => {
  const ratings = model.analyze(''); ratings[0].value = 100;
  assert.equal(model.alignment('aiVendor', ratings).score, 72.5);
  assert.equal(model.alignment('aiVendor', ratings).coverage, 45);
  assert.equal(model.alignment('researchProgram', ratings).score, 50);
  assert.equal(model.alignment('researchProgram', ratings).coverage, 0);
});

test('a confirmed gap differs from unknown without exceeding score bounds', () => {
  const ratings = model.analyze(''); ratings[3].value = 0;
  assert.equal(model.alignment('researchProgram', ratings).score, 32.5);
  for (const key of Object.keys(model.weights)) {
    assert.equal(model.weights[key].reduce((sum, weight) => sum + weight, 0), 100);
    assert.equal(model.alignment(key, ratings.map(item => ({ ...item, value: 100 }))).score, 100);
    assert.equal(model.alignment(key, ratings.map(item => ({ ...item, value: 0 }))).score, 0);
  }
});
