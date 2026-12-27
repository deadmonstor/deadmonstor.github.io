/* Checks that every local link, image, script and #section in _site exists. */
const fs = require('fs');
const path = require('path');
const { outputDir } = require('./build');

const pages = new Map(fs.readdirSync(outputDir, { recursive: true })
  .filter(file => file.endsWith('.html'))
  .map(file => [path.join(outputDir, file), fs.readFileSync(path.join(outputDir, file), 'utf8')]));
const issues = [];

for (const [file, html] of pages) {
  for (const [, reference] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|\/\/|#$)/i.test(reference)) continue;

    const [, target, hash] = reference.match(/^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/);
    const targetPath = decodeURIComponent(target).replace(/\/$/, '/index.html');
    const targetFile = targetPath.startsWith('/') ? path.join(outputDir, targetPath)
      : targetPath ? path.resolve(path.dirname(file), targetPath) : file;
    const missing = !targetFile.startsWith(outputDir + path.sep) || !fs.existsSync(targetFile);
    const missingSection = hash && pages.has(targetFile) && !pages.get(targetFile).includes(`id="${hash}"`);
    if (missing || missingSection) issues.push(`${path.relative(outputDir, file)} -> ${reference}`);
  }
}

if (issues.length) {
  console.error(`Broken links:\n${issues.map(issue => `- ${issue}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`No broken links in ${pages.size} pages.`);
}
