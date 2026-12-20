(function () {
  'use strict';
  const owner = /^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\.github\.io$/i.exec(location.hostname);
  if (!owner) return;
  let repository;
  try {
    repository = decodeURIComponent(location.pathname.split('/').filter(Boolean)[0] || '');
  } catch {
    return;
  }
  // Only a valid repository segment may replace the explicit HTML fallback.
  if (!/^[a-z0-9._-]+$/i.test(repository) || repository === '.' || repository === '..') return;
  const url = 'https://github.com/' + owner[1] + '/' + repository;
  document.querySelectorAll('[data-source-link]').forEach(link => { link.href = url; });
})();
