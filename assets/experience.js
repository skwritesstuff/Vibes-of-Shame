/* Local, inspectable career-context rubric. No network or model calls. */
const ExperienceAssessment = (() => {
  const dimensions = [
    { key: 'commercial', label: 'Commercial & customer work',
      rule: 'Sales/account roles, business development, enterprise deals, or customer discovery.',
      pattern: /\b(sales|account executive|account manager|business development|customer discovery|closed.{0,35}(deal|contract)|enterprise deals?|partnerships)\b/i,
      next: 'Describe a customer problem, your role in the decision, and a verifiable commercial outcome.' },
    { key: 'delivery', label: 'Technical delivery',
      rule: 'Software/engineering roles or explicit building, integration, deployment, and operations work.',
      pattern: /\b(software engineer|developer|solutions architect|devops|site reliability|built.{0,45}(app|software|system|api)|deploy(?:ed|ment)|integrat(?:ed|ion)|orchestration)\b/i,
      next: 'Show a working system or integration and explain your own contribution, testing, and operational trade-offs.' },
    { key: 'ai', label: 'Applied AI work',
      rule: 'Explicit AI/ML, model evaluation, LLM, RAG, or AI-agent work; employer names alone do not count.',
      pattern: /\b(AI|ML|machine learning|large language model|LLM|RAG|model evaluation|AI agents?|AI coding)\b/i,
      context: /\b(built|developed|trained|evaluated|evaluations?|implemented|shipped|integrated|applied|delivered|used|directed|led|sold|supported|worked|managed|engineer|scientist|researcher|consultant|projects?|agents?|applications?)\b/i,
      next: 'Document an AI use case with a baseline, evaluation method, limitations, and your contribution.' },
    { key: 'research', label: 'Research practice',
      rule: 'Research roles, publications, experiments, or thesis work.',
      pattern: /\b(research (assistant|scientist|associate)|peer.reviewed|published.{0,35}(paper|research)|publications?|thesis|experiments?|ablation)\b/i,
      next: 'Write a research question, reproduce a result, and show how an experiment could disprove your hypothesis.' },
    { key: 'quantitative', label: 'Quantitative foundations',
      rule: 'Explicit mathematics, statistics, algorithms, or quantitative analysis.',
      pattern: /\b(statistics|statistical|linear algebra|calculus|probability|algorithms?|mathematics|quantitative analysis)\b/i,
      next: 'Check the target role or program prerequisites and supply relevant coursework or a worked quantitative project.' },
    { key: 'selfstudy', label: 'Independent learning & projects',
      rule: 'Self-study, independent projects, open-source work, an app studio, or shipping personal projects.',
      pattern: /\b(self.study|self.taught|independent (project|app|study)|open.source|personal projects?|app studio|built and (shipped|ship)|shipped.{0,30}apps?)\b/i,
      next: 'Show a completed independent project, what you learned, and the feedback you used to improve it.' }
  ];
  // Each row totals 100. Alignment with existing experience is distinct from desire to learn.
  const weights = {
    researchProgram: [0, 10, 15, 35, 30, 10],
    appliedProgram: [5, 15, 20, 10, 25, 25],
    aiVendor: [45, 20, 15, 0, 5, 15],
    independentStudy: [5, 10, 15, 10, 15, 45],
    workAndLearning: [20, 25, 15, 5, 10, 25],
    industryResearch: [0, 20, 20, 35, 20, 5]
  };
  const levels = [
    ['', 'Unknown / not established'], ['0', 'Gap I want to develop · 0'],
    ['40', 'Limited exposure · 40'], ['70', 'Relevant experience · 70'],
    ['100', 'Sustained ownership with outcomes · 100']
  ];
  function analyze(text) {
    const lines = text.split(/\n|(?<=[.!?])\s+/).map(line => line.trim()).filter(Boolean);
    return dimensions.map(dimension => {
      const evidence = lines.filter(line => dimension.pattern.test(line) && (!dimension.context || dimension.context.test(line)) &&
        !/\b(no|not|never|without|lack|lacking|aspiring|seeking|interested|hope|want|plan|goal)\b/i.test(line)).slice(0, 3);
      // A matching passage proposes relevance, not proficiency. The visitor must review before use.
      return { key: dimension.key, value: evidence.length ? 70 : null, evidence };
    });
  }
  function alignment(key, ratings) {
    const row = weights[key];
    return {
      score: row.reduce((sum, weight, i) => sum + weight * (ratings[i].value ?? 50), 0) / 100,
      coverage: row.reduce((sum, weight, i) => sum + (ratings[i].value === null ? 0 : weight), 0)
    };
  }
  return { dimensions, weights, levels, analyze, alignment };
})();
