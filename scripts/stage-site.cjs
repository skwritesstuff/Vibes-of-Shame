const fs = require('node:fs');
// Deploy only the public app, never tests, tooling, dependency installs, or Git metadata.
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
fs.copyFileSync('index.html', 'dist/index.html');
fs.cpSync('assets', 'dist/assets', { recursive: true });
fs.writeFileSync('dist/.nojekyll', '');
console.log('Staged index.html and assets/ in dist/.');
