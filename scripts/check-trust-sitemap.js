const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const trustRoutes = ['privacy', 'contact', 'about', 'terms'];
const expected = trustRoutes.map((route) => `https://youkamap.kr/${route}/`);
const legacy = trustRoutes.map((route) => `https://youkamap.kr/${route}.html`);
const failures = [];

for (const url of expected) {
  if (locations.filter((location) => location === url).length !== 1) {
    failures.push(`expected exactly once: ${url}`);
  }
}

for (const url of legacy) {
  if (locations.includes(url)) {
    failures.push(`legacy trust URL must not be present: ${url}`);
  }
}

for (const route of trustRoutes) {
  if (!fs.existsSync(path.join(root, route, 'index.html'))) {
    failures.push(`missing static trust page: /${route}/`);
  }
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Verified ${expected.length} canonical trust URLs in sitemap.xml.`);
