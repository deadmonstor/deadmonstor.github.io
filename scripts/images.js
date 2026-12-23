/* Swaps the pictures in a page for WebP copies that are no bigger than they need to be. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const cacheDir = path.join(root, 'node_modules', '.cache', 'site-images');
const defaultWidth = 1720;
const converting = new Map();

async function writeWebp(content, maxWidth, file) {
  const webp = await sharp(content)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, webp);
}

async function convert(source, maxWidth, outputDir) {
  const file = path.join(root, source);
  if (!fs.existsSync(file)) throw new Error(`can't find the image ${source}`);

  const content = fs.readFileSync(file);
  const hash = crypto.createHash('md5').update(content).digest('hex').slice(0, 8);
  const name = `${path.basename(source, path.extname(source))}-${maxWidth}-${hash}.webp`;
  const cached = path.join(cacheDir, name);
  // The same picture is often on a page twice, so share the conversion
  if (!converting.has(name)) {
    converting.set(name, fs.existsSync(cached) ? Promise.resolve() : writeWebp(content, maxWidth, cached));
  }
  await converting.get(name);

  const output = path.join(outputDir, 'assets/img/webp', name);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.copyFileSync(cached, output);
  const { width, height } = await sharp(cached).metadata();
  return { url: `assets/img/webp/${name}`, width, height };
}

async function replaceAsync(text, pattern, replacer) {
  const replacements = await Promise.all([...text.matchAll(pattern)].map(match => replacer(...match)));
  return text.replace(pattern, () => replacements.shift());
}

async function optimiseImages(html, outputDir) {
  const withImages = await replaceAsync(html, /<img [^>]*?src="((?:\.\.\/)?)(assets\/img\/[^"]+\.(?:png|jpe?g))"[^>]*>/g, async (tag, prefix, source) => {
    const maxWidth = Number(tag.match(/ data-max-width="(\d+)"/)?.[1]) || defaultWidth;
    const { url, width, height } = await convert(source, maxWidth, outputDir);
    const size = / width="/.test(tag) ? '' : ` width="${width}" height="${height}"`;
    return tag
      .replace(/ data-max-width="\d+"/, '')
      .replace(`src="${prefix}${source}"`, `src="${prefix}${url}"${size}`);
  });

  return replaceAsync(withImages, /(url\('|<link rel="preload" as="image" href=")((?:\.\.\/)?)(assets\/img\/[^'"]+\.(?:png|jpe?g))/g, async (match, start, prefix, source) => {
    const { url } = await convert(source, defaultWidth, outputDir);
    return `${start}${prefix}${url}`;
  });
}

module.exports = { optimiseImages };
