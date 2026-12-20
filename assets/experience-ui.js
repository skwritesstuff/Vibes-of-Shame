let experienceDraft = null;
let appliedExperience = null;

function experienceBlend() {
  return appliedExperience ? Number(byId('experience-influence').value) / 100 : 0;
}

function invalidateExperience(message) {
  appliedExperience = null;
  experienceDraft = null;
  byId('experience-findings').replaceChildren();
  byId('experience-comparison').replaceChildren();
  byId('experience-next-steps').replaceChildren();
  byId('experience-review').classList.add('hidden');
  byId('experience-status').textContent = message;
  updatePathRanking(getPriorities());
}

function initExperienceAssessment() {
  byId('profile-history').addEventListener('input', () => invalidateExperience('History changed. Assess it again before applying it; ranking currently uses priorities alone.'));
  byId('btn-assess-history').addEventListener('click', () => {
    const history = byId('profile-history').value.trim();
    if (!history) { showToast('Paste or import employment history first.'); byId('profile-history').focus(); return; }
    if (experienceDraft && !confirm('Replace the current assessment with new suggestions from your history?')) return;
    appliedExperience = null;
    experienceDraft = ExperienceAssessment.analyze(history);
    const findings = byId('experience-findings'); findings.replaceChildren();
    experienceDraft.forEach((rating, index) => {
      const dimension = ExperienceAssessment.dimensions[index];
      const card = document.createElement('div'); card.className = 'rounded-xl bg-slate-900 border border-slate-700 p-4 space-y-3';
      const label = document.createElement('label'); label.htmlFor = 'experience-rating-' + rating.key; label.className = 'font-semibold text-sm'; label.textContent = dimension.label;
      const rule = document.createElement('p'); rule.className = 'text-xs text-slate-400'; rule.textContent = 'Rule: ' + dimension.rule;
      const evidence = document.createElement('div'); evidence.className = 'text-xs text-slate-300 space-y-2 break-words';
      if (rating.evidence.length) rating.evidence.forEach(line => { const quote = document.createElement('blockquote'); quote.className = 'border-l-2 border-cyan-800 pl-3'; quote.textContent = line; evidence.appendChild(quote); });
      else evidence.textContent = 'No matching passage found. This does not establish a lack of experience; correct the rating if you have evidence.';
      const select = document.createElement('select'); select.id = label.htmlFor; select.className = 'cost-select';
      ExperienceAssessment.levels.forEach(([value, text]) => { const option = document.createElement('option'); option.value = value; option.textContent = text; select.appendChild(option); });
      select.value = rating.value === null ? '' : String(rating.value);
      const noteLabel = document.createElement('label'); noteLabel.htmlFor = 'experience-note-' + rating.key; noteLabel.className = 'block text-xs text-slate-400'; noteLabel.textContent = 'Your correction or supporting evidence (optional)';
      const note = document.createElement('textarea'); note.id = noteLabel.htmlFor; note.rows = 2; note.maxLength = 1000; note.className = 'cost-select';
      function revise() {
        rating.value = select.value === '' ? null : Number(select.value); rating.note = note.value.trim();
        appliedExperience = null;
        byId('experience-status').textContent = 'Assessment edited. Apply your reviewed ratings to update the ranking.';
        updatePathRanking(getPriorities());
      }
      select.addEventListener('change', revise); note.addEventListener('input', revise);
      card.append(label, rule, evidence, select, noteLabel, note); findings.appendChild(card);
    });
    byId('experience-review').classList.remove('hidden');
    byId('experience-status').textContent = `${experienceDraft.filter(item => item.evidence.length).length} of 6 areas have matching passages. Review the suggestions, correct them, then apply the assessment.`;
    updatePathRanking(getPriorities());
    byId('experience-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  byId('btn-apply-assessment').addEventListener('click', () => {
    if (!experienceDraft?.some(item => item.value !== null)) { showToast('All areas are unknown. Add evidence or confirm a rating before applying.'); return; }
    appliedExperience = experienceDraft.map(item => ({ ...item, evidence: [...item.evidence] }));
    byId('experience-status').textContent = 'Reviewed assessment applied. Inspect its influence and the score changes below.';
    updatePathRanking(getPriorities());
  });
  byId('btn-remove-assessment').addEventListener('click', () => {
    appliedExperience = null;
    byId('experience-status').textContent = 'Ranking uses priorities alone. Your assessment is retained here for review.';
    updatePathRanking(getPriorities());
  });
  byId('experience-influence').addEventListener('input', () => {
    byId('experience-influence-value').textContent = byId('experience-influence').value + '%';
    updatePathRanking(getPriorities());
  });
  const header = document.createElement('tr');
  ['Path', ...ExperienceAssessment.dimensions.map(dimension => dimension.label)].forEach(text => { const th = document.createElement('th'); th.scope = 'col'; th.className = 'p-3'; th.textContent = text; header.appendChild(th); });
  byId('experience-matrix-head').appendChild(header);
  Object.entries(ExperienceAssessment.weights).forEach(([key, weights]) => {
    const row = document.createElement('tr'); row.className = 'border-t border-slate-700';
    [schoolTargetData[key].name, ...weights.map(weight => weight + '%')].forEach((text, index) => { const cell = document.createElement(index ? 'td' : 'th'); cell.className = 'p-3'; if (!index) cell.scope = 'row'; cell.textContent = text; row.appendChild(cell); });
    byId('experience-matrix-body').appendChild(row);
  });
}

function renderExperienceResults(ranked) {
  byId('experience-results').classList.toggle('hidden', !appliedExperience);
  if (!appliedExperience) return;
  const table = byId('experience-comparison'); table.replaceChildren();
  const next = byId('experience-next-steps'); next.replaceChildren();
  ranked.forEach(path => {
    const row = document.createElement('tr'); row.className = 'border-t border-slate-700';
    const change = path.total ? path.fit - path.priorityFit : null;
    [schoolTargetData[path.key].name, path.total ? path.priorityFit.toFixed(1) : '—', path.experience.score.toFixed(1), path.experience.coverage + '%', path.total ? path.fit.toFixed(1) : '—', change === null ? '—' : (change >= 0 ? '+' : '') + change.toFixed(1)].forEach((text, index) => {
      const cell = document.createElement(index ? 'td' : 'th'); cell.className = 'p-3'; if (!index) cell.scope = 'row'; cell.textContent = text; row.appendChild(cell);
    }); table.appendChild(row);
    const weighted = ExperienceAssessment.dimensions.map((dimension, i) => ({ ...dimension, weight: ExperienceAssessment.weights[path.key][i], rating: appliedExperience[i] })).filter(item => item.weight > 0).sort((a, b) => b.weight - a.weight);
    const strengths = weighted.filter(item => item.rating.value >= 70).slice(0, 2);
    const questions = weighted.filter(item => item.rating.value === null || item.rating.value < 70).slice(0, 2);
    const card = document.createElement('div'); card.className = 'rounded-xl bg-slate-900 p-4 space-y-3';
    const title = document.createElement('h4'); title.className = 'font-semibold text-sm'; title.textContent = schoolTargetData[path.key].name;
    const support = document.createElement('p'); support.className = 'text-xs text-cyan-200'; support.textContent = strengths.length ? 'Build on: ' + strengths.map(item => item.label + ' (' + item.weight + '% of this rubric)').join('; ') + '.' : 'No high-rated supporting area confirmed yet.';
    card.append(title, support);
    questions.forEach(item => { const p = document.createElement('p'); p.className = 'text-xs text-slate-300'; p.textContent = (item.rating.value === null ? 'Verify: ' : 'Develop: ') + item.label + '. ' + item.next; card.appendChild(p); });
    if (!questions.length) { const p = document.createElement('p'); p.className = 'text-xs text-slate-400'; p.textContent = 'Verify these strengths against actual role or program requirements.'; card.appendChild(p); }
    next.appendChild(card);
  });
}

function experienceForExport() {
  if (!appliedExperience) return '## Experience assessment\n\nNot applied; current ranking uses priorities alone.';
  return '## Experience assessment\n\nVisitor-reviewed local rubric. Influence: ' + (experienceBlend() * 100).toFixed(0) + '%. Unknown ratings use neutral 50; coverage is reported separately. No hiring or admission prediction.\n\n' +
    appliedExperience.map((rating, i) => ExperienceAssessment.dimensions[i].label + ': ' + (rating.value ?? 'unknown') + '\nMatched passages:\n' + (rating.evidence.join('\n') || '[none]') + '\nVisitor note: ' + (rating.note || '[none]')).join('\n\n') +
    '\n\nExperience path weights (commercial / delivery / applied AI / research / quantitative / self-study):\n' + Object.entries(ExperienceAssessment.weights).map(([key, weights]) => schoolTargetData[key].name + ': ' + weights.join(' / ')).join('\n');
}
