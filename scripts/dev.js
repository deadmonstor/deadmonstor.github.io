/* Previews the site, drafts and scheduled posts included, and refreshes the browser when something changes. */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { build, outputDir, root } = require('./build');

const port = Number(process.env.PORT) || 8000;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'text/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf'
};
const browsers = new Set();
let version = 0;
let building = Promise.resolve();

async function rebuild() {
  try {
    // home.js is loaded with require, so forget the old copy
    delete require.cache[require.resolve('./home')];
    await build({ includeUnpublished: true });
    version = Date.now();
    console.log(`${new Date().toLocaleTimeString()} updated`);
    browsers.forEach(browser => browser.write('data: reload\n\n'));
  } catch (error) {
    console.error(`\nCouldn't build: ${error.message}\n`);
  }
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/__reload') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    response.write(url.searchParams.get('version') === String(version) ? '\n' : 'data: reload\n\n');
    browsers.add(response);
    request.on('close', () => browsers.delete(response));
    return;
  }

  const file = path.join(outputDir, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(outputDir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Not found');
    return;
  }
  const extension = path.extname(file);
  const content = fs.readFileSync(file);
  response.writeHead(200, { 'Content-Type': types[extension] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  const reloadScript = `<script>new EventSource("/__reload?version=${version}").onmessage = () => location.reload();</script>`;
  response.end(extension === '.html' ? content.toString().replace('</body>', `${reloadScript}</body>`) : content);
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use, is the preview already running?` : error.message);
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  let timer;
  const queueBuild = () => { building = building.then(rebuild); };
  const queue = () => {
    clearTimeout(timer);
    timer = setTimeout(queueBuild, 150);
  };
  queueBuild();
  fs.watch(path.join(root, 'posts'), queue);
  fs.watch(path.join(root, 'assets'), { recursive: true }, queue);
  fs.watch(root, (event, file) => file === 'index.html' && queue());
  fs.watch(__dirname, (event, file) => ['home.js', 'blog-template.tpl'].includes(file) && queue());
  console.log(`\nPreview: http://localhost:${port}/blog.html\nPress Ctrl+C to stop.\n`);
});
