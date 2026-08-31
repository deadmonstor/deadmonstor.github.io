const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const issues = [];

function getHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return getHtmlFiles(entryPath);
    return entry.isFile() && entry.name.endsWith('.html') ? [entryPath] : [];
  });
}

function isExternal(reference) {
  return /^(?:https?:|mailto:|javascript:|data:|#|\/\/)/i.test(reference);
}

for (const file of getHtmlFiles(root)) {
  const html = fs.readFileSync(file, 'utf8');
  const references = html.matchAll(/(?:href|src)="([^"#?]+)"/g);

  for (const match of references) {
    const reference = decodeURIComponent(match[1]);
    if (isExternal(reference)) continue;

    const target = path.resolve(path.dirname(file), reference);
    if (!target.startsWith(root + path.sep) || !fs.existsSync(target)) {
      issues.push(`${path.relative(root, file)} -> ${reference}`);
    }
  }
}

if (issues.length) {
  console.error('Missing local HTML targets:');
  issues.forEach(issue => console.error(`- ${issue}`));
  process.exitCode = 1;
} else {
  console.log('No missing local href/src targets found in HTML files.');
}
