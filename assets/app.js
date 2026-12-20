// All drafts and notes live only in this page session. No messages or model requests are sent.
const byId = id => document.getElementById(id);
const priorityKeys = ['thesis', 'systems', 'multimodal', 'faculty', 'leadership'];
const priorityLabels = ['Learning velocity', 'Enterprise / systems leverage', 'Applied AI depth', 'Frontier access', 'Research depth'];
const prototypeContext = 'School or Work is a browser-only self-study tool for comparing postgraduate study and industry paths. Results combine visitor priorities and any reviewed experience assessment. Inspect the assumptions and verify actual role and program requirements.';
const modelContext = 'Illustrative Conceptual Model (Synthetic Trade-offs). All simulator values come from invented browser formulas. No model inference, dataset evaluation, hardware measurement, or live lab benchmarking occurs.';

const profileFields = ['name', 'focus', 'linkedin', 'history', 'highlight'];
let pdfModulePromise;

function getProfile() {
  return Object.fromEntries(profileFields.map(key => [key, byId('profile-' + key).value.trim()]));
}

function profileForExport() {
  const profile = getProfile();
  return '## Your background\n\nName: ' + (profile.name || '[not entered]') +
    '\nRole or direction: ' + (profile.focus || '[not entered]') +
    '\nLinkedIn reference: ' + (profile.linkedin || '[not entered]') +
    '\n\nEmployment history (entered or imported locally):\n' + (profile.history || '[not entered]') +
    '\n\nSelected accomplishment for outreach:\n' + (profile.highlight || '[not entered]');
}

function extractEmploymentSection(text) {
  const cleaned = text.replace(/\u00a0/g, ' ').replace(/^\s*Page\s+\d+\s+of\s+\d+\s*$/gmi, '').replace(/\n{3,}/g, '\n\n').trim();
  const heading = /(?:^|\n)[ \t]*(?:Experience|Employment History|Work Experience|Professional Experience)[ \t]*(?:\n|$)/i.exec(cleaned);
  if (!heading) return { text: cleaned, sectionFound: false };
  const remainder = cleaned.slice(heading.index + heading[0].length);
  const end = /(?:^|\n)[ \t]*(?:Education|Licenses & Certifications|Skills|Languages|Recommendations)[ \t]*(?:\n|$)/i.exec(remainder);
  return { text: (end ? remainder.slice(0, end.index) : remainder).trim(), sectionFound: true };
}

async function readProfilePdf(file) {
  if (location.protocol === 'file:') throw new Error('Use the hosted site for PDF import, or paste your history when opening a local HTML file.');
  pdfModulePromise ||= import(new URL('./assets/vendor/pdfjs/pdf.min.mjs', document.baseURI).href);
  const pdfjs = await pdfModulePromise;
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./assets/vendor/pdfjs/pdf.worker.min.mjs', document.baseURI).href;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, enableXfa: false });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 25) throw new Error('Please use a PDF of 25 pages or fewer, or paste the relevant employment history.');
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.filter(item => typeof item.str === 'string').map(item => item.str + (item.hasEOL ? '\n' : ' ')).join(''));
      page.cleanup();
    }
    return pages.join('\n');
  } finally {
    await task.destroy();
  }
}

function initProfileImport() {
  const input = byId('profile-import');
  const history = byId('profile-history');
  const status = byId('profile-import-status');
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    if (history.value.trim() && !window.confirm('Replace the employment-history field with imported text? Other fields and saved drafts will stay as they are.')) { input.value = ''; return; }
    input.disabled = true; history.readOnly = true; byId('btn-clear-profile').disabled = true;
    status.textContent = 'Reading this file locally…';
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Please use a file smaller than 5 MB, or paste the relevant text.');
      const extension = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'txt'].includes(extension)) throw new Error('Choose a profile PDF or a .txt file.');
      const text = extension === 'pdf' ? await readProfilePdf(file) : await file.text();
      const result = extractEmploymentSection(text);
      if (!result.text.trim()) throw new Error('No readable text was found. Paste your history, or use a text-based PDF export.');
      if (result.text.length > 20000) throw new Error('This contains more than 20,000 characters. Paste the relevant roles instead.');
      history.value = result.text;
      history.dispatchEvent(new Event('input', { bubbles: true }));
      status.textContent = result.sectionFound ? 'Employment section imported locally. Review it, then add your name and one accomplishment for outreach.' : 'Text imported locally. Review it and keep the employment details you want to use.';
    } catch (error) {
      status.textContent = error.name === 'PasswordException' ? 'This PDF needs a password. Export an unlocked copy or paste the text instead.' : error.message || 'Could not read this file. Paste your history instead.';
    } finally {
      input.disabled = false; history.readOnly = false; byId('btn-clear-profile').disabled = false; input.value = '';
    }
  });
  byId('btn-clear-profile').addEventListener('click', () => {
    profileFields.forEach(key => { byId('profile-' + key).value = ''; });
    input.value = '';
    invalidateExperience('Background cleared. Ranking uses priorities alone.');
    status.textContent = 'Background fields cleared. Existing drafts are unchanged.';
  });
}

const employerOptions = [
  { name: 'Adobe', careers: 'https://careers.adobe.com/' },
  { name: 'Amazon Web Services', careers: 'https://aws.amazon.com/careers/' },
  { name: 'Anthropic', careers: 'https://www.anthropic.com/careers' },
  { name: 'Cohere', careers: 'https://cohere.com/careers' },
  { name: 'Databricks', careers: 'https://www.databricks.com/company/careers' },
  { name: 'ElevenLabs', careers: 'https://elevenlabs.io/careers' },
  { name: 'Google Cloud', careers: 'https://www.google.com/about/careers/applications/' },
  { name: 'Hugging Face', careers: 'https://apply.workable.com/huggingface/' },
  { name: 'IBM', careers: 'https://www.ibm.com/careers' },
  { name: 'Microsoft', careers: 'https://careers.microsoft.com/' },
  { name: 'Mistral AI', careers: 'https://mistral.ai/careers/' },
  { name: 'NVIDIA', careers: 'https://www.nvidia.com/en-us/about-nvidia/careers/' },
  { name: 'OpenAI', careers: 'https://openai.com/careers/' },
  { name: 'Oracle', careers: 'https://www.oracle.com/careers/' },
  { name: 'Palantir', careers: 'https://www.palantir.com/careers/' },
  { name: 'Salesforce', careers: 'https://www.salesforce.com/company/careers/' },
  { name: 'SAP', careers: 'https://jobs.sap.com/' },
  { name: 'ServiceNow', careers: 'https://careers.servicenow.com/' },
  { name: 'Snowflake', careers: 'https://careers.snowflake.com/' },
  { name: 'SpaceX/xAI', careers: 'https://spacexsi.com/careers' }
];

function updateEmployerSelection(name) {
  const employer = employerOptions.find(option => option.name === name);
  const link = byId('employer-careers-link');
  link.classList.toggle('hidden', !employer);
  if (employer) {
    link.href = employer.careers;
    link.setAttribute('aria-label', 'View careers at ' + employer.name);
  } else {
    link.removeAttribute('href');
    link.removeAttribute('aria-label');
  }
  byId('outreach-custom-company').classList.toggle('hidden', byId('outreach-company').value !== 'custom');
}

function initEmployerOptions() {
  ['employer-select', 'outreach-company'].forEach(id => {
    employerOptions.forEach(employer => byId(id).appendChild(new Option(employer.name, employer.name)));
  });
  byId('outreach-company').appendChild(new Option('Enter another company or program…', 'custom'));
  byId('employer-select').addEventListener('change', event => {
    byId('outreach-company').value = event.target.value;
    updateEmployerSelection(event.target.value);
  });
  byId('outreach-company').addEventListener('change', event => {
    byId('employer-select').value = event.target.value === 'custom' ? '' : event.target.value;
    updateEmployerSelection(event.target.value);
  });
  updateEmployerSelection('');
}

function updateIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = 'pointer-events-auto px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl ' +
    (type === 'warning' ? 'bg-amber-950 text-amber-200 border border-amber-700' : 'bg-cyan-950 text-cyan-200 border border-cyan-700');
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  byId('toast-container').replaceChildren(toast);
  setTimeout(() => toast.remove(), 2200);
}

async function copyText(text, successMessage, failureMessage = 'Copy was blocked. Select the draft and copy it manually.') {
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('aria-label', 'Text to copy');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    const previousFocus = document.activeElement;
    helper.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    helper.remove();
    if (previousFocus) previousFocus.focus();
    if (!copied) {
      showToast(failureMessage, 'warning');
      return false;
    }
  }
  showToast(successMessage, 'success');
  return true;
}

function downloadText(text, filename, mime) {
  const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Download prepared from your current page-session draft.', 'success');
}

const sopTemplates = {
  hook: `Name: [Your Name]\n\nI am evaluating postgraduate programs against employment in the AI industry. My current decision: [your decision and why].\n\nMy conclusion should account for my priorities, role requirements, program costs, and evidence. The live evaluation result is shown separately and updates with your priorities and any applied experience assessment.`,
  provenance: `My relevant work experience: [describe only work you have actually done].\n\nEvidence I can share: [project, responsibility, outcome, and a verifiable link where appropriate].\n\nHow that experience might transfer to the role I want: [specific responsibility and evidence].\n\nGaps I still need to address: [skills or experience to develop].`,
  research: `Self-study questions I want to understand: [technical concepts and practical use cases].\n\nA small learning project: [scope, input, and intended output].\n\nEvidence of progress: [what I can actually build, explain, or evaluate].\n\nNext learning exercise: [a question, evaluation plan, and evidence to collect].`,
  pi: `Path I am evaluating: [program or industry role].\n\nQuestions about velocity: How quickly could I build, learn from feedback, and take responsibility?\n\nQuestions about leverage: How would my existing enterprise/systems experience compound in this setting?\n\nQuestions about frontier access: What tools, technical colleagues, and customer problems would I actually work with?\n\nQuestions about trade-offs: What are the time commitments, costs, role requirements, and limits on that access?\n\nEvidence still needed: [specific conversations, role details, or program information].`,
  vision: `My decision: [Your Name]'s next step is [chosen path].\n\nWhy this path fits: [reasons supported by your priorities and evidence].\n\nNext action: [one concrete step].\n\nWhat would change my mind: [new evidence or changed constraints].\n\nReview date: [a date in 12–18 months, or sooner if new evidence changes the decision]. The live model result is included separately; it does not overwrite my decision.`
};
const sectionTitles = {
  hook: '1. Decision & priorities',
  provenance: '2. Work experience & evidence',
  research: '3. Self-study concept notes',
  pi: '4. Path questions & trade-offs',
  vision: '5. Verdict & next action'
};
const decisionDrafts = { ...sopTemplates };
let activeSopSec = 'hook';

const schoolTargetData = {
  researchProgram: { name: 'Research-oriented master’s', short: 'Research-oriented master’s' },
  appliedProgram: { name: 'Applied/professional master’s', short: 'Applied program' },
  aiVendor: { name: 'AI solutions vendor', short: 'AI vendor' },
  independentStudy: { name: 'Self-directed study', short: 'Self-study' },
  workAndLearning: { name: 'Employer-supported learning', short: 'Work + learning' },
  industryResearch: { name: 'Industry research role', short: 'Industry research' }
};
// Deliberately visible heuristic assumptions, not measured program or employer statistics.
const pathScoreMatrix = {
  researchProgram: [75, 65, 90, 80, 90],
  appliedProgram: [85, 75, 95, 75, 55],
  aiVendor: [95, 95, 90, 95, 20],
  independentStudy: [95, 60, 75, 65, 50],
  workAndLearning: [80, 90, 80, 75, 45],
  industryResearch: [65, 65, 95, 95, 75]
};
const priorityPresets = { equal: [50, 50, 50, 50, 50], industry: [80, 90, 75, 85, 15], postgraduate: [20, 10, 60, 70, 100] };

function rankPaths(weights, includeExperience = true) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return Object.entries(pathScoreMatrix).map(([key, scores], order) => {
    const numerator = scores.reduce((sum, score, index) => sum + score * weights[index], 0);
    const priorityFit = total === 0 ? null : numerator / total;
    const experience = includeExperience && appliedExperience ? ExperienceAssessment.alignment(key, appliedExperience) : null;
    const blend = includeExperience ? experienceBlend() : 0;
    return { key, order, scores, numerator, total, priorityFit, experience, fit: total === 0 ? null : (1 - blend) * priorityFit + blend * (experience?.score ?? 0) };
  }).sort((a, b) => (b.fit ?? 0) - (a.fit ?? 0) || a.order - b.order);
}

function rankingSummary(ranked) {
  if (!ranked[0].total) return 'Set at least one priority to calculate fit';
  const leaders = ranked.filter(path => Math.abs(path.fit - ranked[0].fit) < 1e-10);
  return `${leaders.length > 1 ? 'Tied lead' : 'Current best fit'}: ${leaders.map(path => schoolTargetData[path.key].name).join(' / ')}`;
}

function updatePathRanking(weights) {
  const ranked = rankPaths(weights);
  const total = ranked[0].total;
  const leaders = total ? ranked.filter(path => Math.abs(path.fit - ranked[0].fit) < 1e-10) : [];
  const grid = byId('schools-grid');
  const list = byId('path-ranking');
  list.replaceChildren();
  ranked.forEach((path, index) => {
    const tied = total && ranked.some(other => other.key !== path.key && Math.abs(other.fit - path.fit) < 1e-10);
    const label = total ? `#${index + 1} · ${path.fit.toFixed(1)}/100 fit${tied ? ' · tied' : ''}` : 'Not ranked · set a priority';
    const card = document.querySelector(`[data-school-id="${path.key}"]`);
    card.querySelector('.path-fit-pill').textContent = label;
    card.dataset.rank = total ? String(index + 1) : '';
    grid.appendChild(card);
    const item = document.createElement('li');
    item.className = 'flex justify-between gap-3 border-b border-slate-800 pb-2';
    const name = document.createElement('span'); name.textContent = `${total ? '#' + (index + 1) + ' ' : ''}${schoolTargetData[path.key].name}`;
    const value = document.createElement('span'); value.className = 'font-mono text-cyan-300 shrink-0';
    value.textContent = total ? path.fit.toFixed(1) + (tied ? ' (tie)' : '') : '—';
    item.append(name, value); list.appendChild(item);
  });
  byId('hero-rank-badge').textContent = total ? (leaders.length > 1 ? 'Joint #1 · current fit' : '#1 · current fit') : 'No ranking';
  byId('hero-verdict-title').textContent = rankingSummary(ranked);
  byId('brief-live-verdict').textContent = rankingSummary(ranked) + (total ? ` · ${ranked[0].fit.toFixed(1)} / 100` : '');
  const scenario = Object.entries(priorityPresets).find(([, values]) => values.every((value, index) => value === weights[index]))?.[0];
  const scenarioLabels = { equal: 'Equal weights · every criterion has the same influence', industry: 'Industry example preset · example preference weights', postgraduate: 'Postgraduate research preset · research-focused preference weights' };
  byId('priority-scenario').textContent = scenarioLabels[scenario] || 'Custom priorities · your current weights';
  const comparison = byId('preset-comparison'); comparison.replaceChildren();
  Object.entries(priorityPresets).forEach(([key, values]) => {
    const results = rankPaths(values);
    const item = document.createElement('p'); item.className = 'rounded-lg bg-slate-900 p-3 text-xs text-slate-300';
    item.textContent = `${key === 'equal' ? 'Equal weights' : key === 'industry' ? 'Industry example preset' : 'Postgraduate research preset'}: ${schoolTargetData[results[0].key].name} · ${results[0].fit.toFixed(1)}/100`;
    comparison.appendChild(item);
  });
  byId('hero-verdict-text').textContent = total ? `${ranked[0].fit.toFixed(1)} / 100 fit. ${appliedExperience ? `${(100 - experienceBlend() * 100).toFixed(0)}% priorities (${ranked[0].priorityFit.toFixed(1)}) + ${(experienceBlend() * 100).toFixed(0)}% reviewed experience (${ranked[0].experience.score.toFixed(1)}); ${ranked[0].experience.coverage}% of this path’s experience rubric has a known rating.` : 'Ranking uses priorities alone. Assess and review your history to include experience.'}${leaders.length > 1 ? ' Equal scores are shown in matrix order.' : ''}` : 'Every weight is zero, so the denominator is zero. No path wins until you give at least one criterion some weight.';
  byId('stat-composite-score').textContent = total ? ranked[0].fit.toFixed(1) : '—';
  byId('adcom-tier-badge').textContent = total ? (leaders.length > 1 ? 'Tied #1 fit' : '#1 fit · ' + schoolTargetData[ranked[0].key].short) : 'No active weights';
  byId('audit-feedback-text').textContent = total ? `The largest priority weight is ${Math.max(...weights)}. Each criterion contributes weight × path score; the total is divided by ${total}. ${appliedExperience ? `Reviewed experience contributes ${(experienceBlend() * 100).toFixed(0)}% of the final fit. ` : ""}Inspect the matrices to see why ${schoolTargetData[ranked[0].key].name} leads${leaders.length > 1 ? ' jointly' : ''}.` : 'All priorities are excluded. Set a weight or load a preset to restore the ranking.';
  byId('weight-total').textContent = `Σ weights = ${total}. Normalized weights: ${weights.map(value => total ? (value / total * 100).toFixed(1) + '%' : '—').join(' / ')}.`;
  const head = byId('matrix-head'); head.replaceChildren();
  const header = document.createElement('tr');
  ['Path assumption', ...priorityLabels.map((label, index) => `${label} · weight ${weights[index]} (${total ? (weights[index] / total * 100).toFixed(1) + '%' : '—'})`)].forEach(label => {
    const cell = document.createElement('th'); cell.scope = 'col'; cell.className = 'p-3 align-top font-semibold'; cell.textContent = label; header.appendChild(cell);
  });
  head.appendChild(header);
  const body = byId('matrix-body'); body.replaceChildren();
  Object.entries(pathScoreMatrix).forEach(([key, scores]) => {
    const row = document.createElement('tr'); row.className = 'border-t border-slate-800';
    const name = document.createElement('th'); name.scope = 'row'; name.className = 'p-3 font-medium'; name.textContent = schoolTargetData[key].name; row.appendChild(name);
    scores.forEach(score => { const cell = document.createElement('td'); cell.className = 'p-3 font-mono text-cyan-200'; cell.textContent = score; row.appendChild(cell); });
    body.appendChild(row);
  });
  byId('score-worked-example').textContent = total ? `${schoolTargetData[ranked[0].key].name}: (${weights.map((weight, index) => `${weight}×${ranked[0].scores[index]}`).join(' + ')}) ÷ ${total} = ${ranked[0].priorityFit.toFixed(2)} priority fit.${appliedExperience ? ` Final = ${(1 - experienceBlend()).toFixed(2)}×${ranked[0].priorityFit.toFixed(2)} + ${experienceBlend().toFixed(2)}×${ranked[0].experience.score.toFixed(2)} = ${ranked[0].fit.toFixed(2)}.` : ''}` : 'Worked example unavailable while Σ weights = 0.';
  renderExperienceResults(ranked);
}

function loadPriorityPreset(key) {
  priorityKeys.forEach((name, index) => { byId('slider-' + name).value = priorityPresets[key][index]; });
  updateAuditScores();
  showToast(key === 'industry' ? "Loaded example industry priorities." : 'Loaded Postgraduate research priorities.');
}

let activeSchoolKey = rankPaths(priorityPresets.equal)[0].key;
let selectedValueFocus = '';
let radarAuditChart;
let paretoChart;

function getPriorities() {
  return priorityKeys.map(key => Number(byId('slider-' + key).value));
}

function initRadarChart() {
  if (!window.Chart) return;
  radarAuditChart = new Chart(byId('chart-radar-audit').getContext('2d'), {
    type: 'radar',
    data: {
      labels: [['Learning', 'velocity'], ['Enterprise /', 'systems leverage'], ['Applied AI', 'depth'], ['Frontier', 'access'], ['Research', 'depth']],
      datasets: [{ label: 'Your self-rated priorities (0–100)', data: getPriorities(), backgroundColor: 'rgba(6,182,212,0.2)', borderColor: '#22d3ee', pointBackgroundColor: '#22d3ee', borderWidth: 2 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      scales: { r: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.08)' }, angleLines: { color: 'rgba(255,255,255,0.08)' }, pointLabels: { color: '#cbd5e1', font: { size: 10 } }, ticks: { display: false } } },
      plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 10 } } } }
    }
  });
}

function updateAuditScores() {
  const values = getPriorities();
  priorityKeys.forEach((key, index) => { byId('score-' + key + '-val').textContent = values[index] + ' / 100'; });
  updatePathRanking(values);
  if (radarAuditChart) {
    radarAuditChart.data.datasets[0].data = values;
    radarAuditChart.update();
  }
}

const costInputs = {
  stanford: { yearsAway: 2, hcpEstimate: 75000, quarterly: { '2025': { standard: 22562, reduced: 14660 }, '2026': { standard: 23239, reduced: 15100 } } },
  // Upper stipend is an annualized, provisional TA scenario, not guaranteed annual support.
  mit: { yearsAway: 5, stipendLow: 51226, stipendHigh: 56340 },
  omscs: { credits: 30, feeLow: 212, feeHigh: 531 }
};
const usd = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

function costReferenceRanges(comp) {
  const stanfordTuitionLow = 5 * costInputs.stanford.quarterly['2025'].standard;
  const stanfordTuitionHigh = 6 * costInputs.stanford.quarterly['2026'].standard;
  const stanfordForegone = costInputs.stanford.yearsAway * comp;
  return {
    stanfordTuitionLow, stanfordTuitionHigh,
    stanfordTotalLow: stanfordTuitionLow + stanfordForegone,
    stanfordTotalHigh: stanfordTuitionHigh + stanfordForegone,
    mitForegone: costInputs.mit.yearsAway * comp,
    mitCostLow: costInputs.mit.yearsAway * (comp - costInputs.mit.stipendHigh),
    mitCostHigh: costInputs.mit.yearsAway * (comp - costInputs.mit.stipendLow)
  };
}

function calculateCosts(comp, mode, year, band, quarters, creditRate, pace) {
  const rate = costInputs.stanford.quarterly[year][band];
  const termFee = pace < 4 ? costInputs.omscs.feeLow : costInputs.omscs.feeHigh;
  const terms = Math.ceil(costInputs.omscs.credits / pace);
  const stanfordTuition = mode === 'hcp' ? costInputs.stanford.hcpEstimate : rate * quarters;
  const foregone = mode === 'hcp' ? 0 : costInputs.stanford.yearsAway * comp;
  return {
    ...costReferenceRanges(comp),
    comp, mode, year, band, quarters, creditRate, pace, rate, terms, termFee,
    stanfordTuition, stanfordForegone: foregone, stanfordTotal: stanfordTuition + foregone,
    omscsTuition: costInputs.omscs.credits * creditRate, omscsFees: terms * termFee,
    omscsTotal: costInputs.omscs.credits * creditRate + terms * termFee
  };
}

function currentCosts() {
  const quarters = byId('stanford-mode').value === 'hcp' ? 6 : Number(byId('stanford-quarters').value);
  if (!Number.isInteger(quarters) || quarters < 3 || quarters > 6) return null;
  return calculateCosts(Number(byId('industry-comp').value), byId('stanford-mode').value,
    byId('stanford-year').value, byId('stanford-band').value, quarters,
    Number(byId('omscs-residency').value), Number(byId('omscs-pace').value));
}

function updateCosts() {
  const valid = byId('stanford-quarters').checkValidity() && byId('stanford-quarters').value !== '';
  byId('stanford-quarters').setAttribute('aria-invalid', String(!valid));
  // An invalid field must never silently yield a plausible cost or stale export.
  const quarters = valid ? Number(byId('stanford-quarters').value) : 6;
  const costs = calculateCosts(Number(byId('industry-comp').value), byId('stanford-mode').value,
    byId('stanford-year').value, byId('stanford-band').value, quarters,
    Number(byId('omscs-residency').value), Number(byId('omscs-pace').value));
  const hcp = costs.mode === 'hcp';
  byId('stanford-fulltime-controls').classList.toggle('hidden', hcp);
  byId('industry-comp-value').textContent = usd(costs.comp) + ' / year';
  byId('stanford-rate-note').textContent = hcp ? 'Stanford Online currently quotes approximately $75,000 inclusive of fees: $1,622/unit × 45 units plus fees. Source checked December 20, 2026; this is an estimate, not a fixed bill.' : `${costs.year}–${String(Number(costs.year) + 1).slice(-2)} engineering tuition: ${usd(costs.rate)}/quarter at ${costs.band === 'standard' ? '11–18' : '8–10'} units. Rates held constant in this scenario.`;
  byId('stanford-cost-label').textContent = hcp ? 'Approx. HCP tuition + fees; keep working' : 'Tuition + 2 years foregone comp';
  byId('stanford-opportunity-cost').textContent = hcp || valid ? (hcp ? '≈ ' : '') + usd(costs.stanfordTotal) : 'Enter 3–6 quarters';
  byId('stanford-cost-formula').textContent = hcp ? `≈ ${usd(costs.stanfordTuition)} tuition + included fees + $0 foregone comp.` : valid ? `${costs.quarters} × ${usd(costs.rate)} = ${usd(costs.stanfordTuition)} tuition; 2 × ${usd(costs.comp)} = ${usd(costs.stanfordForegone)} foregone comp.` : 'Choose a whole number of billed quarters from 3 to 6 to calculate this scenario.';
  byId('stanford-reference-range').textContent = hcp
    ? 'HCP reference: $1,622 × 45 = $72,990 tuition; approximately $75,000 including fees, with $0 foregone comp.'
    : `5–6-quarter reference at the 2025–27 standard rates: ${usd(costs.stanfordTuitionLow)}–${usd(costs.stanfordTuitionHigh)} tuition + ${usd(2 * costs.comp)} foregone comp = ${usd(costs.stanfordTotalLow)}–${usd(costs.stanfordTotalHigh)}. Your selected scenario is shown above.`;
  byId('mit-opportunity-cost').textContent = usd(costs.mitCostLow) + '–' + usd(costs.mitCostHigh);
  byId('mit-cost-formula').textContent = `5 × ${usd(costs.comp)} = ${usd(costs.mitForegone)} foregone gross pay, less 5 × (${usd(costInputs.mit.stipendLow)}–${usd(costInputs.mit.stipendHigh)} annual stipend). Tuition assumed covered; midpoint ${usd((costs.mitCostLow + costs.mitCostHigh) / 2)}.`;
  byId('omscs-opportunity-cost').textContent = usd(costs.omscsTotal);
  byId('omscs-cost-formula').textContent = `30 × ${usd(costs.creditRate)} + ${costs.terms} × ${usd(costs.termFee)} = ${usd(costs.omscsTuition)} tuition + ${usd(costs.omscsFees)} fees + $0 foregone comp.`;
  updatePlanningHorizon();
}

// Invented, deterministic teaching formulas. These are not calibrated to any model or hardware.
function syntheticMetrics(sparsity, frames, precision) {
  const multiplier = precision === 'fp16' ? 1 : precision === 'int8' ? 0.52 : 0.28;
  const latency = Math.max(5.2, 58 * (1 - sparsity / 100 * 0.78) * Math.sqrt(frames / 64) * multiplier * 0.95);
  const psnr = Math.max(28, 41.5 - sparsity * 0.065 - (precision === 'int8' ? 0.3 : precision === 'fp4' ? 1.8 : 0));
  const memory = Math.max(0.6, 8.8 * (1 - sparsity / 100 * 0.72) * multiplier * frames / 64);
  return { latency, psnr, memory, fps: 1000 / latency };
}

function initParetoChart() {
  if (!window.Chart) return;
  paretoChart = new Chart(byId('chart-sim-pareto').getContext('2d'), {
    type: 'line',
    data: { labels: [], datasets: [
      { label: 'Synthetic latency (ms)', data: [], borderColor: '#22d3ee', backgroundColor: 'rgba(6,182,212,0.1)', yAxisID: 'y', tension: 0.2, pointRadius: 3 },
      { label: 'Synthetic PSNR (dB)', data: [], borderColor: '#a5b4fc', backgroundColor: 'transparent', yAxisID: 'y1', borderDash: [4,4], tension: 0.2, pointRadius: 3 }
    ] },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 10 } }, title: { display: true, text: 'Synthetic pruning setting', color: '#94a3b8' } },
        y: { type: 'linear', position: 'left', grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#22d3ee', font: { size: 10 } }, title: { display: true, text: 'Synthetic latency (ms)', color: '#22d3ee' } },
        y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false }, ticks: { color: '#a5b4fc', font: { size: 10 } }, title: { display: true, text: 'Synthetic PSNR (dB)', color: '#a5b4fc' } }
      },
      plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 10 }, boxWidth: 12 } } }
    }
  });
}

function drawAttentionGrid(sparsity) {
  const canvas = byId('canvas-attention-grid');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cols = 16, rows = 10, cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const distance = Math.hypot((col - 7.5) / 8, (row - 4.5) / 5);
      cells.push({ row, col, salience: Math.max(0, 1 - distance * 0.9) + ((col * 3 + row * 7) % 10) * 0.03 });
    }
  }
  // A fixed illustrative pattern, not attention extracted from video or a neural network.
  cells.sort((a, b) => a.salience - b.salience);
  const pruneCount = Math.round(cells.length * sparsity / 100);
  const cellW = canvas.width / cols, cellH = canvas.height / rows;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  cells.forEach((cell, index) => {
    ctx.fillStyle = index < pruneCount ? '#080c14' : `rgba(6,182,212,${Math.min(0.95, 0.3 + cell.salience * 0.6)})`;
    ctx.fillRect(cell.col * cellW, cell.row * cellH, cellW - 1, cellH - 1);
  });
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `Synthetic 16 by 10 token grid: ${pruneCount} of 160 illustrative patches pruned. No image is processed.`);
}

function updateSimulator() {
  const sparsity = Number(byId('sim-slider-sparsity').value);
  const frames = Number(byId('sim-slider-window').value);
  const chosen = document.querySelector('.sim-quant-btn[aria-pressed="true"]') || document.querySelector('.sim-quant-btn.bg-cyan-950');
  const precision = chosen ? chosen.dataset.quant : 'int8';
  const result = syntheticMetrics(sparsity, frames, precision);
  const baseline = syntheticMetrics(0, frames, precision);
  byId('sim-sparsity-val').textContent = sparsity + '% synthetic pruning';
  byId('sim-window-val').textContent = frames + ' hypothetical frames';
  byId('metric-latency').textContent = result.latency.toFixed(1) + ' ms';
  byId('metric-throughput').textContent = result.fps.toFixed(1) + ' FPS';
  byId('metric-psnr').textContent = result.psnr.toFixed(1) + ' dB';
  byId('metric-memory').textContent = result.memory.toFixed(1) + ' GB';
  byId('metric-latency-delta').textContent = (baseline.latency / result.latency).toFixed(1) + '× synthetic ratio';
  byId('metric-mem-saved').textContent = Math.round((1 - result.memory / baseline.memory) * 100) + '% synthetic reduction';
  drawAttentionGrid(sparsity);
  if (paretoChart) {
    const samples = [...new Set([0, 20, 40, 60, 65, 75, 85, sparsity])].sort((a, b) => a - b);
    paretoChart.data.labels = samples.map(value => value + '%');
    paretoChart.data.datasets[0].data = samples.map(value => Number(syntheticMetrics(value, frames, precision).latency.toFixed(1)));
    paretoChart.data.datasets[1].data = samples.map(value => Number(syntheticMetrics(value, frames, precision).psnr.toFixed(1)));
    paretoChart.update();
  }
}

function setActiveSchool(key, announce = true) {
  if (!schoolTargetData[key]) return;
  activeSchoolKey = key;
  document.querySelectorAll('.school-card').forEach(card => {
    const selected = card.dataset.schoolId === key;
    card.classList.toggle('border-cyan-500/80', selected);
    card.classList.toggle('glow-cyan', selected);
    const button = card.querySelector('.select-school-btn');
    if (button) button.setAttribute('aria-pressed', String(selected));
  });
  byId('stat-pi-match').textContent = schoolTargetData[key].short;
  if (announce) showToast('Path selected for reflection: ' + schoolTargetData[key].name);
}

function currentShareUrl() {
  return ShareSettings.url(location.href, Object.fromEntries(ShareSettings.fields.map(field => [field.id, byId(field.id).value])));
}

function buildResultSummary() {
  // Public summary reads numeric controls only; private assessments and age are deliberately excluded.
  const ranked = rankPaths(getPriorities(), false);
  const first = ranked[0].total
    ? `School or Work result (weights only): #1 ${schoolTargetData[ranked[0].key].name} (${ranked[0].fit.toFixed(1)}/100) vs. #2 ${schoolTargetData[ranked[1].key].name} (${ranked[1].fit.toFixed(1)}/100)${Math.abs(ranked[0].fit - ranked[1].fit) < 1e-10 ? ' — tied' : ''}`
    : 'School or Work result (weights only): Unranked — all five priorities are zero.';
  const defaults = calculateCosts(Number(byId('industry-comp').value), 'fulltime', '2025', 'standard', 6, 227, 6);
  return first + '\n' +
    `At ${usd(defaults.comp)}/yr comp: Stanford MS FT ~${usd(defaults.stanfordTotal)}; HCP ~${usd(costInputs.stanford.hcpEstimate)} | MIT PhD reference ${usd(defaults.mitCostLow)}–${usd(defaults.mitCostHigh)} after stipend (upper stipend provisional) | GT OMSCS ~${usd(defaults.omscsTotal)}. Default scenarios: gross, undiscounted, pre-tax; Stanford before optional CA/RA; excludes raises, living costs and post-degree pay lift.` + '\n' +
    'Test your own weights (100% browser-only): ' + currentShareUrl().href;
}

function hydrateSharedSettings() {
  const settings = ShareSettings.parse(location.hash);
  Object.entries(settings).forEach(([id, value]) => { byId(id).value = value; });
  byId('experience-influence-value').textContent = byId('experience-influence').value + '%';
}

function focusProfileField(key) {
  document.querySelector('[data-tab="tab-readiness"]').click();
  byId('background-details').open = true;
  byId('profile-' + key).focus();
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateSharedSettings();
  activeSchoolKey = rankPaths(getPriorities())[0].key;
  initEmployerOptions();
  initProfileImport();
  initExperienceAssessment();
  initPlanningHorizon();
  updateIcons();
  initRadarChart();
  initParetoChart();
  updateAuditScores();
  updateCosts();
  ['industry-comp', 'stanford-mode', 'stanford-year', 'stanford-band', 'stanford-quarters', 'omscs-residency', 'omscs-pace'].forEach(id => byId(id).addEventListener('input', updateCosts));
  setActiveSchool(activeSchoolKey, false);
  document.querySelectorAll('.sim-quant-btn').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.quant === 'int8')));
  updateSimulator();
  if (!window.Chart) showToast('Charts could not load. The draft tools, controls, and synthetic metric cards still work.', 'warning');

  function switchMode(mode, scroll = true) {
    const evaluator = mode === 'warroom';
    byId('view-warroom').classList.toggle('hidden', !evaluator);
    byId('view-dossier').classList.toggle('hidden', evaluator);
    byId('btn-mode-dossier').classList.toggle('hidden', !evaluator);
    byId('btn-mode-warroom').classList.toggle('hidden', evaluator);
    if (!evaluator) {
      if (paretoChart) paretoChart.resize();
      updateSimulator();
    } else if (radarAuditChart) radarAuditChart.resize();
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  byId('btn-mode-warroom').addEventListener('click', () => switchMode('warroom'));
  byId('btn-mode-dossier').addEventListener('click', () => switchMode('dossier'));
  byId('btn-switch-back-warroom').addEventListener('click', () => switchMode('warroom'));
  switchMode('warroom', false);

  document.querySelectorAll('.warroom-tab-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.warroom-tab-btn').forEach(other => {
        const active = other === button;
        other.className = 'warroom-tab-btn flex items-center gap-2 px-3 py-2 rounded-lg transition-all whitespace-nowrap ' + (active ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-800/50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50');
        other.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('.warroom-tab-content').forEach(panel => panel.classList.toggle('hidden', panel.id !== button.dataset.tab));
      if (button.dataset.tab === 'tab-readiness' && radarAuditChart) radarAuditChart.resize();
    });
  });
  window.addEventListener('hashchange', () => {
    hydrateSharedSettings(); updateAuditScores(); updateCosts();
  });
  byId('btn-share-weights').addEventListener('click', () => {
    if (!['http:', 'https:'].includes(location.protocol)) {
      showToast('Open the hosted page or a local HTTP server to share a link.', 'warning'); return;
    }
    const link = currentShareUrl();
    history.replaceState(null, '', link.pathname + link.hash);
    copyText(link.href, 'Link copied: numeric settings only. No background or notes included.', 'Copy was blocked. Copy the link from your address bar.');
  });
  byId('btn-copy-result-summary').addEventListener('click', async () => {
    if (!['http:', 'https:'].includes(location.protocol)) {
      showToast('Open the hosted page or a local HTTP server to share a summary.', 'warning'); return;
    }
    const summary = buildResultSummary();
    byId('result-summary-text').value = summary;
    const copied = await copyText(summary, 'Three-line summary copied. Numeric settings only.', 'Copy was blocked. Select and copy the numeric summary below.');
    byId('result-summary-fallback').classList.toggle('hidden', copied);
    if (!copied) { byId('result-summary-text').focus(); byId('result-summary-text').select(); }
  });
  priorityKeys.forEach(key => byId('slider-' + key).addEventListener('input', updateAuditScores));
  byId('btn-builder-priorities').addEventListener('click', () => loadPriorityPreset('industry'));
  byId('btn-postgraduate-priorities').addEventListener('click', () => loadPriorityPreset('postgraduate'));
  byId('btn-reset-audit').addEventListener('click', () => {
    priorityKeys.forEach(key => { byId('slider-' + key).value = 50; });
    updateAuditScores();
    showToast('Equal weights loaded: 50 / 100 for every criterion.');
  });

  document.querySelectorAll('.school-filter-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.school-filter-btn').forEach(other => {
        const active = other === button;
        other.className = 'school-filter-btn px-2.5 py-1 rounded-md text-xs font-semibold border ' + (active ? 'bg-cyan-950 text-cyan-300 border-cyan-800' : 'text-slate-400 hover:text-white bg-slate-900 border-slate-800');
        other.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('.school-card').forEach(card => card.classList.toggle('hidden', button.dataset.filter !== 'all' && card.dataset.geo !== button.dataset.filter));
    });
  });
  document.querySelectorAll('.select-school-btn').forEach(button => button.addEventListener('click', event => {
    event.stopPropagation(); setActiveSchool(button.dataset.school);
  }));
  document.querySelectorAll('.school-card').forEach(card => card.addEventListener('click', () => setActiveSchool(card.dataset.schoolId)));
  document.querySelectorAll('.wedge-card').forEach(card => {
    const select = () => {
      document.querySelectorAll('.wedge-card').forEach(other => {
        const active = other === card;
        other.className = 'wedge-card text-left p-4 rounded-xl border cursor-pointer transition-all ' + (active ? 'border-cyan-500/50 bg-cyan-950/30' : 'border-slate-800 bg-slate-900/60 hover:border-slate-700');
        other.setAttribute('aria-pressed', String(active));
      });
      selectedValueFocus = card.querySelector('h4').textContent.trim();
      showToast('Value proposition focus: ' + selectedValueFocus);
    };
    card.setAttribute('role', 'button'); card.tabIndex = 0;
    card.addEventListener('click', select);
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } });
  });

  const editor = byId('sop-editor-textarea');
  editor.value = decisionDrafts[activeSopSec];
  function saveCurrentSection() { decisionDrafts[activeSopSec] = editor.value; }
  function updateWordCount() {
    const words = editor.value.trim();
    byId('sop-word-count').textContent = (words ? words.split(/\s+/).length : 0) + ' words';
  }
  function updateSectionTitle() { byId('sop-section-title').textContent = sectionTitles[activeSopSec]; }
  editor.addEventListener('input', () => { saveCurrentSection(); updateWordCount(); });
  updateWordCount(); updateSectionTitle();
  document.querySelectorAll('.sop-sec-btn').forEach(button => button.addEventListener('click', () => {
    saveCurrentSection();
    activeSopSec = button.dataset.sec;
    editor.value = decisionDrafts[activeSopSec];
    document.querySelectorAll('.sop-sec-btn').forEach(other => {
      const active = other === button;
      other.className = 'sop-sec-btn px-2.5 py-1 rounded font-semibold whitespace-nowrap ' + (active ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-white');
      other.setAttribute('aria-pressed', String(active));
    });
    updateSectionTitle(); updateWordCount();
  }));
  byId('btn-load-sop-template').addEventListener('click', () => {
    if (editor.value !== sopTemplates[activeSopSec] && !window.confirm('Replace this section with its starting prompts? Your edits to this section will be removed.')) return;
    editor.value = sopTemplates[activeSopSec]; saveCurrentSection(); updateWordCount();
    showToast('Starting prompts restored for this section.');
  });
  byId('btn-copy-sop').addEventListener('click', () => copyText(editor.value, 'Current decision-brief section copied.'));
  byId('btn-profile-brief').addEventListener('click', () => {
    const profile = getProfile();
    if (!profile.history) { showToast('Paste or import your employment history first.'); byId('profile-history').focus(); return; }
    saveCurrentSection();
    if (decisionDrafts.provenance !== sopTemplates.provenance && !window.confirm('Replace the Work experience & evidence section with your current background? Other brief sections will stay as they are.')) return;
    decisionDrafts.provenance = `Name: ${profile.name || '[Your Name]'}\n\nRole or direction: ${profile.focus || '[your direction]'}\n\nEmployment history:\n${profile.history}\n\nSelected accomplishment:\n${profile.highlight || '[choose an example from your history]'}${profile.linkedin ? '\n\nLinkedIn reference: ' + profile.linkedin : ''}\n\nHow this experience supports my next step: [your reasoning].`;
    if (activeSopSec === 'provenance') editor.value = decisionDrafts.provenance;
    document.querySelector('[data-tab="tab-sop"]').click();
    document.querySelector('[data-sec="provenance"]').click();
    showToast('Your background is in the brief. Review and add your reasoning.');
  });


  const recipientTypes = { hiring: 'Hiring team', solutions: 'Solutions or implementation leader', sales: 'Enterprise sales leader', product: 'Technical product team', program: 'Program information contact' };
  const outreachDrafts = {};
  let activeRecipient = byId('select-pi-email').value || 'hiring';
  const emailEditor = byId('email-body-text');
  function outreachTemplate(key) {
    if (key === 'program') return `Hello [Program information contact],\n\nI am [Your Name], and I am comparing postgraduate study with employment in the AI industry. My current direction is [your decision and reasons]. I would like to understand whether [Program] addresses [specific learning goal or gap].\n\nCould you share information about [curriculum, supervision, project access, time commitment, or another concrete question]? I am gathering information rather than presenting this message as an application.\n\nI used a self-study prototype to organize the comparison.\n\nThank you,\n[Your Name]`;
    return `Hello [${recipientTypes[key]} / Company],\n\nI am [Your Name], and I am exploring employment at a leading AI solutions vendor. My relevant background is [your actual experience and a verifiable example]. I am interested in how that experience could help your team solve [specific enterprise problem].\n\nWhile evaluating postgraduate programs versus industry, I used a self-study prototype to reflect on velocity, compounding enterprise/systems leverage, and frontier access. My current decision is [your conclusion and reasons]. I would like to test that reasoning against the responsibilities of a specific role.\n\nCould we discuss [a specific role or question about your team's work]? Here is evidence of my relevant work: [verified portfolio or project link].\n\nThank you,\n[Your Name]`;
  }
  function currentOutreach() {
    return { to: byId('email-to-line').textContent, subject: byId('email-subject-line').textContent, body: emailEditor.value };
  }
  function showOutreach() {
    const draft = outreachDrafts[activeRecipient] ?? {
      to: activeRecipient === 'program' ? '[Program information contact]' : '[' + recipientTypes[activeRecipient] + ' / Company]',
      subject: activeRecipient === 'program' ? 'Questions about [Program] for a study-versus-industry comparison' : 'Exploring enterprise AI opportunities with [Company]',
      body: outreachTemplate(activeRecipient)
    };
    byId('email-to-line').textContent = draft.to;
    byId('email-subject-line').textContent = draft.subject;
    emailEditor.value = draft.body;
  }
  emailEditor.addEventListener('input', () => { outreachDrafts[activeRecipient] = currentOutreach(); });
  byId('select-pi-email').addEventListener('change', event => {
    outreachDrafts[activeRecipient] = currentOutreach();
    activeRecipient = event.target.value;
    showOutreach();
  });
  byId('btn-personal-outreach').addEventListener('click', () => {
    const profile = getProfile();
    const missing = !profile.name ? 'name' : !profile.history ? 'history' : !profile.highlight ? 'highlight' : null;
    if (missing) {
      focusProfileField(missing);
      showToast(missing === 'highlight' ? 'Choose one accomplishment from your history for the outreach draft.' : 'Add your name and employment history in Your background.');
      return;
    }
    if (outreachDrafts[activeRecipient] && !window.confirm('Replace this saved outreach draft with a draft from your background?')) return;
    const company = (byId('outreach-company').value === 'custom' ? byId('outreach-company-custom').value : byId('outreach-company').value).trim();
    const program = activeRecipient === 'program';
    const focus = profile.focus || 'my next career step';
    const body = program
      ? `Hello,\n\nI’m ${profile.name}, and I’m comparing postgraduate study with an industry path as I explore ${focus}.\n\nOne example from my experience:\n${profile.highlight}\n\nCould you share how ${company || 'your program'} connects its curriculum and outcomes to this direction, including the time commitment and total cost?\n\nThank you,\n${profile.name}`
      : `Hello ${company ? company + ' team' : 'there'},\n\nI’m ${profile.name}, and I’m exploring ${focus}${company ? ' at ' + company : ''}.\n\nOne example from my experience:\n${profile.highlight}\n\nCould we discuss where that experience could be useful to your team and what you would want me to demonstrate?\n\nThank you,\n${profile.name}`;
    outreachDrafts[activeRecipient] = { to: company || recipientTypes[activeRecipient], subject: program ? 'Questions about postgraduate study and career fit' : 'Exploring ' + focus + (company ? ' at ' + company : ''), body };
    showOutreach();
    showToast('Draft created from your name and selected accomplishment. Review before copying.');
  });
  byId('btn-builder-outreach').addEventListener('click', () => {
    if (outreachDrafts[activeRecipient] && !window.confirm('Replace this saved draft with a generic enterprise-sales example?')) return;
    const company = (byId('outreach-company').value === 'custom' ? byId('outreach-company-custom').value : byId('outreach-company').value).trim();
    const program = activeRecipient === 'program';
    const intro = `I’m [Your Name], with experience in [your enterprise sales background].`;
    const body = program
      ? `Hello,\n\n${intro} I’m comparing postgraduate study with an industry path.\n\nCould you share how ${company || 'your program'} connects its curriculum and outcomes to [my career direction], including the time commitment and total cost?\n\nThank you,\n[Your Name]`
      : `Hello ${company ? company + ' team' : 'there'},\n\n${intro} I’m exploring enterprise sales opportunities${company ? ' at ' + company : ''}.\n\nOne relevant example is [a customer problem, your contribution, and a verifiable outcome]. I would like to understand how that experience could support [a specific responsibility on your team].\n\nCould we discuss the role’s priorities and the evidence you would want me to demonstrate?\n\nThank you,\n[Your Name]`;
    outreachDrafts[activeRecipient] = {
      to: company || (program ? 'Program information team' : recipientTypes[activeRecipient]),
      subject: program ? 'Program questions from an enterprise SaaS sales perspective' : 'Enterprise AI sales opportunities' + (company ? ' at ' + company : ''),
      body
    };
    showOutreach();
    showToast('Generic sales example loaded. Replace the placeholders before copying.');
  });
  showOutreach();
  byId('btn-copy-email').addEventListener('click', () => copyText('Subject: ' + byId('email-subject-line').textContent + '\n\n' + emailEditor.value, 'Outreach draft copied. Nothing was sent.'));

  byId('sim-slider-sparsity').addEventListener('input', updateSimulator);
  byId('sim-slider-window').addEventListener('input', updateSimulator);
  document.querySelectorAll('.sim-quant-btn').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.sim-quant-btn').forEach(other => {
      const active = other === button;
      other.className = 'sim-quant-btn py-1.5 rounded-lg text-xs font-mono font-semibold border ' + (active ? 'bg-cyan-950 text-cyan-300 border-cyan-800' : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700');
      other.setAttribute('aria-pressed', String(active));
    });
    updateSimulator();
  }));

  const milestones = [...document.querySelectorAll('#milestones-checklist input[type="checkbox"]')];
  function updateRoadmapProgress() {
    const completed = milestones.filter(box => box.checked).length;
    const percent = milestones.length ? Math.round(completed / milestones.length * 100) : 0;
    byId('roadmap-progress-bar').style.width = percent + '%';
    byId('roadmap-progress-text').textContent = percent + '%';
  }
  milestones.forEach(box => box.addEventListener('change', updateRoadmapProgress));
  updateRoadmapProgress();

  let activeModal = null;
  let modalTrigger = null;
  function openModal(id) {
    if (activeModal) closeModal();
    modalTrigger = document.activeElement;
    activeModal = byId(id);
    activeModal.setAttribute('role', 'dialog');
    activeModal.setAttribute('aria-modal', 'true');
    const title = activeModal.querySelector('h2, h3');
    title.id = id + '-title'; activeModal.setAttribute('aria-labelledby', title.id);
    activeModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    activeModal.querySelector('button, textarea').focus();
  }
  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.add('hidden');
    activeModal = null;
    document.body.style.overflow = '';
    if (modalTrigger) modalTrigger.focus();
  }
  [['btn-schedule-briefing', 'modal-schedule'], ['btn-open-export', 'modal-export'], ['btn-open-guide', 'modal-guide']].forEach(([button, modal]) => byId(button).addEventListener('click', () => openModal(modal)));
  ['btn-close-schedule-modal', 'btn-modal-cancel', 'btn-close-export-modal', 'btn-close-guide-modal', 'btn-guide-got-it'].forEach(id => byId(id).addEventListener('click', closeModal));
  byId('btn-modal-send').addEventListener('click', () => { closeModal(); showToast('Note kept in this page session only. Refreshing clears it; nothing was sent.'); });
  ['modal-schedule', 'modal-export', 'modal-guide'].forEach(id => byId(id).addEventListener('click', event => { if (event.target === byId(id)) closeModal(); }));
  document.addEventListener('keydown', event => {
    if (!activeModal) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key === 'Tab') {
      const targets = [...activeModal.querySelectorAll('button, textarea, input, select, a[href]')].filter(element => !element.disabled);
      const first = targets[0], last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  function buildDecisionBrief() {
    saveCurrentSection();
    const priorities = getPriorities().map((value, index) => '- ' + priorityLabels[index] + ': ' + value + ' / 100 (self-rated priority)').join('\n');
    const ranked = rankPaths(getPriorities());
    const rankingText = ranked[0].total ? ranked.map((path, index) => `${index + 1}. ${schoolTargetData[path.key].name}: ${path.fit.toFixed(2)} / 100 (priority fit ${path.priorityFit.toFixed(2)}${path.experience ? `; experience ${path.experience.score.toFixed(2)}; known coverage ${path.experience.coverage}%` : ''})`).join('\n') : 'No ranking: all priority weights are zero.';
    const matrixText = Object.entries(pathScoreMatrix).map(([key, scores]) => schoolTargetData[key].name + ': ' + scores.join(' / ')).join('\n');
    const costs = currentCosts();
    const costText = [
      'Industry annual comp assumption: ' + byId('industry-comp-value').textContent,
      'Stanford MS CS (' + byId('stanford-mode').selectedOptions[0].textContent + '): ' + byId('stanford-opportunity-cost').textContent,
      byId('stanford-rate-note').textContent,
      byId('stanford-cost-formula').textContent,
      byId('stanford-reference-range').textContent,
      'MIT EECS PhD, funded doctoral reference only: ' + byId('mit-opportunity-cost').textContent,
      byId('mit-cost-formula').textContent,
      byId('mit-stipend-note').textContent,
      'Georgia Tech OMSCS, working-study scenario: ' + byId('omscs-opportunity-cost').textContent,
      byId('omscs-cost-formula').textContent,
      costs ? 'Inputs captured from this page session.' : 'Stanford scenario incomplete: correct billed quarters before relying on its result.',
      'Published 2025–2027 inputs; checked December 20, 2026. Gross, undiscounted pre-tax scenarios, not lifetime earnings. No living costs, taxes, raises, financing, benefits, study-time cost, reimbursement, or post-degree compensation lift. Full-time Stanford excludes non-tuition fees and is before optional CA/RA funding; MS funding is not guaranteed. MIT assumes covered tuition and 12-month stipend support for five years; the upper stipend is provisional. See sources and on-page assumptions.'
    ].join('\n');
    const sources = [...document.querySelectorAll('#cost-calculator a[href]')].map(link => '- ' + link.textContent.replace(' ↗', '') + ': ' + link.getAttribute('href')).join('\n');
    const snapshot = '## Live weighted evaluation\n\n' + rankingSummary(ranked) + (ranked[0].total ? ' · ' + ranked[0].fit.toFixed(1) + ' / 100' : '') + '\n\nPriority formula: sum(weight × path score) / sum(weights). When applied, final fit = (1 − experience influence) × priority fit + experience influence × experience alignment. Hand-authored assumptions; no forced winner. Exact ties use matrix display order.\n\n' + rankingText + '\n\nMatrix (velocity / leverage / applied AI / frontier access / research depth):\n' + matrixText + '\n\n## Tuition and foregone compensation scenario\n\n' + costText + '\n\nSources:\n' + sources;
    const sections = Object.entries(sectionTitles).map(([key, title]) => '## ' + title + '\n\n' + decisionDrafts[key]).join('\n\n');
    return '# School or Work\n\n' + prototypeContext + '\n\n## Context\n\n' + modelContext + '\n\n' + profileForExport() + '\n\n' + planningHorizonForExport() + '\n\n' + experienceForExport() + '\n\n## Current reflection\n\nPath selected for manual review (independent of rank): ' + schoolTargetData[activeSchoolKey].name + '\nValue proposition focus: ' + (selectedValueFocus || '[not selected]') + '\n\n' + priorities + '\n\n' + snapshot + '\n\n' + sections + '\n\n## Local scratchpad\n\n' + (byId('modal-note-input').value || '[No note entered]') + '\n';
  }
  function exportBrief() { downloadText(buildDecisionBrief(), 'AI_Path_Decision_Brief.md', 'text/markdown'); }
  byId('btn-export-sop-markdown').addEventListener('click', exportBrief);
  byId('btn-dl-sop-md').addEventListener('click', exportBrief);
  byId('btn-dl-dossier-summary').addEventListener('click', () => {
    const checklist = milestones.map(box => (box.checked ? '[x] ' : '[ ] ') + document.querySelector('label[for="' + box.id + '"]').textContent.trim()).join('\n');
    downloadText(buildDecisionBrief() + '\n## Next-action checklist\n\n' + checklist + '\n\n## Current outreach draft (not sent)\n\n' + emailEditor.value + '\n', 'AI_Path_Evaluation_Notes.txt', 'text/plain');
  });
  byId('btn-print-dossier').addEventListener('click', () => {
    closeModal(); switchMode('dossier', false);
    setTimeout(() => window.print(), 300);
  });
});
