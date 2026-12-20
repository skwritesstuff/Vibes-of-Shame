// Optional time/cost arithmetic only. Age never enters path fit or experience ratings.
const PlanningHorizon = (() => {
  function evaluate(ageText, endpointText, scenarios) {
    if (ageText === '' && endpointText === '') return { status: 'empty', rows: [] };
    if (ageText === '' || endpointText === '') return { status: 'incomplete', rows: [] };
    if (!/^\d+$/.test(ageText) || !/^\d+$/.test(endpointText)) return { status: 'invalid', rows: [] };
    const age = Number(ageText), endpoint = Number(endpointText);
    if (age < 0 || age > 120 || endpoint > 120 || endpoint <= age) return { status: 'invalid', rows: [] };
    if (!scenarios.every(row => Number.isFinite(row.years) && row.years > 0 && Number.isFinite(row.cost) && row.cost >= 0)) return { status: 'invalid-costs', rows: [] };
    const horizon = endpoint - age;
    return { status: 'ready', age, endpoint, horizon, rows: scenarios.map(row => {
      const earningYears = Math.max(0, horizon - row.years);
      return { ...row, completionAge: age + row.years, earningYears, annualUplift: earningYears > 0 ? row.cost / earningYears : null };
    }) };
  }
  return { evaluate };
})();

function currentPlanningHorizon() {
  const age = byId('planning-age').value, endpoint = byId('planning-end-age').value;
  const costs = currentCosts();
  const hcpYears = Number(byId('planning-hcp-years').value);
  const termsPerYear = Number(byId('planning-terms-per-year').value);
  if (!costs || ![3, 4, 5].includes(hcpYears) || ![2, 3].includes(termsPerYear)) return { status: 'invalid-costs', rows: [] };
  return PlanningHorizon.evaluate(age, endpoint, [
    { name: 'Stanford MS CS · ' + (costs.mode === 'hcp' ? 'HCP' : 'full-time'), years: costs.mode === 'hcp' ? hcpYears : 2, cost: costs.stanfordTotal },
    { name: 'Georgia Tech OMSCS', years: costs.terms / termsPerYear, cost: costs.omscsTotal }
  ]);
}

function updatePlanningHorizon() {
  const result = currentPlanningHorizon();
  byId('planning-hcp-years').disabled = byId('stanford-mode').value !== 'hcp';
  const messages = {
    empty: 'Enter your age and the age you want to plan through to compare the time available after study.',
    incomplete: 'Enter both ages to calculate your planning horizon.',
    invalid: 'Use whole ages from 0 to 120, with the planning endpoint later than your current age.',
    'invalid-costs': 'Correct the cost or study-duration inputs before calculating this scenario.'
  };
  byId('planning-status').textContent = result.status === 'ready' ? `${result.horizon} years in your chosen horizon. Required uplift is a break-even target, not a salary prediction.` : messages[result.status];
  byId('planning-age').setAttribute('aria-invalid', String(result.status === 'invalid'));
  byId('planning-end-age').setAttribute('aria-invalid', String(result.status === 'invalid'));
  byId('planning-results').classList.toggle('hidden', result.status !== 'ready');
  const body = byId('planning-results-body'); body.replaceChildren();
  result.rows.forEach(row => {
    const tr = document.createElement('tr'); tr.className = 'border-t border-slate-700';
    [row.name, row.years.toFixed(1), row.completionAge.toFixed(1), row.earningYears.toFixed(1), row.annualUplift === null ? 'No recovery period within this horizon' : usd(row.annualUplift) + ' / year'].forEach((text, index) => {
      const cell = document.createElement(index ? 'td' : 'th'); cell.className = 'p-3'; if (!index) cell.scope = 'row'; cell.textContent = text; tr.appendChild(cell);
    }); body.appendChild(tr);
  });
}

function initPlanningHorizon() {
  ['planning-age', 'planning-end-age', 'planning-hcp-years', 'planning-terms-per-year'].forEach(id => byId(id).addEventListener('input', updatePlanningHorizon));
  byId('btn-clear-horizon').addEventListener('click', () => {
    byId('planning-age').value = ''; byId('planning-end-age').value = '';
    byId('planning-hcp-years').value = '3'; byId('planning-terms-per-year').value = '2';
    updatePlanningHorizon();
  });
}

function planningHorizonForExport() {
  const result = currentPlanningHorizon();
  if (result.status !== 'ready') return '## Optional time horizon\n\n' + byId('planning-status').textContent;
  return `## Optional time horizon\n\nCurrent age: ${result.age}. Chosen endpoint: ${result.endpoint}. Horizon: ${result.horizon} years. Age is used only for time/cost arithmetic, not path fit.\n\n` +
    result.rows.map(row => `${row.name}: ${row.years.toFixed(1)} study years; completion age ${row.completionAge.toFixed(1)}; ${row.earningYears.toFixed(1)} years after study in this horizon; required annual uplift ${row.annualUplift === null ? 'not calculable within this horizon' : usd(row.annualUplift)}.`).join('\n') +
    '\n\nRequired uplift = modeled tuition/fees plus foregone compensation divided by years after study within the chosen horizon. No salary premium, retirement age, or hiring outcome is assumed. Gross, undiscounted scenario; no gains during study, taxes, financing, raises, or benefits modeled.';
}
