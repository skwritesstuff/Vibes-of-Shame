const fs = require('node:fs');
const path = require('node:path');

// Explicit files only. Versions and package integrity are pinned in package-lock.json.
const files = [
  ['chart.js/dist/chart.umd.js', 'chartjs/chart.umd.js'],
  ['chart.js/LICENSE.md', 'chartjs/LICENSE.md'],
  ['@kurkle/color/LICENSE.md', 'chartjs/LICENSE-color.md'],
  ['lucide/dist/umd/lucide.min.js', 'lucide/lucide.min.js'],
  ['lucide/LICENSE', 'lucide/LICENSE'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'fonts/inter-latin-wght-normal.woff2'],
  ['@fontsource-variable/inter/LICENSE', 'fonts/LICENSE-Inter'],
  ['@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'fonts/jetbrains-mono-latin-wght-normal.woff2'],
  ['@fontsource-variable/jetbrains-mono/LICENSE', 'fonts/LICENSE-JetBrains-Mono'],
  ['pdfjs-dist/build/pdf.min.mjs', 'pdfjs/pdf.min.mjs'],
  ['pdfjs-dist/build/pdf.worker.min.mjs', 'pdfjs/pdf.worker.min.mjs'],
  ['pdfjs-dist/LICENSE', 'pdfjs/LICENSE']
];

if (require.main === module) {
  for (const [source, destination] of files) {
    const target = path.join('assets/vendor', destination);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join('node_modules', source), target);
  }
  console.log(`Copied ${files.length} pinned vendor files, including licenses.`);
}
module.exports = files;
