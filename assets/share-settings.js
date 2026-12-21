// Explicit numeric allowlist: never serialize a form, profile, assessment, or draft.
const ShareSettings = (() => {
  const fields = [
    { key: 'velocity', id: 'slider-thesis', min: 0, max: 100, step: 1 },
    { key: 'leverage', id: 'slider-systems', min: 0, max: 100, step: 1 },
    { key: 'applied', id: 'slider-multimodal', min: 0, max: 100, step: 1 },
    { key: 'frontier', id: 'slider-faculty', min: 0, max: 100, step: 1 },
    { key: 'research', id: 'slider-leadership', min: 0, max: 100, step: 1 },
    { key: 'experience', id: 'experience-influence', min: 0, max: 50, step: 5 },
    { key: 'comp', id: 'industry-comp', min: 80000, max: 500000, step: 10000 }
  ];
  function normalize(raw, field) {
    if (typeof raw !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(raw)) return null;
    const number = Number(raw);
    if (!Number.isFinite(number)) return null;
    const bounded = Math.min(field.max, Math.max(field.min, number));
    return Math.min(field.max, Math.max(field.min, field.min + Math.round((bounded - field.min) / field.step) * field.step));
  }
  function parse(hash) {
    const values = Object.create(null);
    if (typeof hash !== 'string' || hash.length > 2048) return values;
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    fields.forEach(field => {
      const entries = params.getAll(field.key);
      if (entries.length !== 1) return;
      const value = normalize(entries[0], field);
      if (value !== null) values[field.id] = value;
    });
    return values;
  }
  function url(currentUrl, values) {
    const result = new URL(currentUrl);
    const params = new URLSearchParams();
    fields.forEach(field => {
      const value = normalize(String(values[field.id]), field);
      if (value !== null) params.set(field.key, String(value));
    });
    result.username = ''; result.password = ''; result.search = '';
    result.hash = params.toString();
    return result;
  }
  return { fields, normalize, parse, url };
})();
