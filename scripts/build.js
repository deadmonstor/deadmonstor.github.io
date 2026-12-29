/*
 * Builds the site into _site:
 * - posts/*.md becomes the blog
 * - index.html gets its jobs, projects and latest posts filled in
 * - everything in assets is copied over
 * - pictures get swapped for small WebP copies
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const { renderIcon } = require('./icons');
const { optimiseImages } = require('./images');

const root = path.resolve(__dirname, '..');
const postsDir = path.join(root, 'posts');
const outputDir = path.join(root, '_site');
const siteUrl = 'https://joshmobley.dev';

// Old links looked like blog.html?post=<key>
const oldPostKeys = {
  '01': 'object-pooling-in-multiplayer-performance-and-pitfalls',
  acorn2d: 'building-acorn2d-tools-from-a-custom-multiplayer-engine',
  gmod: 'how-garry-s-mod-kickstarted-my-game-dev-journey',
  mario: 'mario-a-platformer-remake-in-sdl',
  mmo: 'designing-a-scalable-mmo-my-final-year-project',
  roslyn: 'using-roslyn-source-generators-to-create-a-networking-library',
  deltasnapshot: 'optimizing-networked-state-sync-a-look-at-s-and-box-s-deltasnapshot-system',
  deltasnapshotbug: 'investigating-the-missing-sync-vars-in-s-and-box-s-deltasnapshot-system',
  objectsnapshots: 'object-leaking-via-initial-snapshots-in-s-and-box',
  towerdefence: 'online-co-op-tower-defence-multiplayer-and-optimization'
};

function slugify(value) {
  return value.toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadPost(file) {
  const fail = message => { throw new Error(`posts/${file}: ${message}`); };
  const source = fs.readFileSync(path.join(postsDir, file), 'utf8').replace(/\r\n/g, '\n');
  const parts = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!parts) fail('needs a block at the top that starts and ends with ---');

  const post = { slug: path.basename(file, '.md'), content: parts[2] };
  for (const line of parts[1].split('\n')) {
    if (!line.trim()) continue;
    const field = line.match(/^(\w+):\s*(.*)$/);
    if (!field) fail(`can't read "${line}" at the top, it should look like "title: My post"`);
    post[field[1]] = field[2].trim();
  }
  for (const name of ['title', 'date', 'description', 'image']) {
    if (!post[name]) fail(`"${name}" is empty`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || Number.isNaN(Date.parse(post.date))) fail(`date should look like 2026-12-23, not "${post.date}"`);
  if (!fs.existsSync(path.join(root, post.image))) fail(`can't find the image ${post.image}`);

  post.draft = post.draft === 'true';
  post.scheduled = post.date > new Date().toISOString().slice(0, 10);
  post.unlisted = post.unlisted === 'true';
  post.month = new Date(post.date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return post;
}

function loadPosts(includeUnpublished) {
  return fs.readdirSync(postsDir)
    .filter(file => file.endsWith('.md'))
    .map(loadPost)
    .filter(post => includeUnpublished || !(post.draft || post.scheduled))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

function renderVideo(id, title) {
  const origin = encodeURIComponent(siteUrl);
  return `<div class="video-wrapper"><iframe src="https://www.youtube-nocookie.com/embed/${id}?origin=${origin}&amp;widget_referrer=${origin}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
}

function renderMarkdown(markdown) {
  const headings = [];
  const usedIds = new Set();
  const tokens = marked.lexer(markdown);

  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens: inline, text, depth }) {
    const base = `section-${slugify(text)}`;
    let id = base;
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
    usedIds.add(id);
    const html = this.parser.parseInline(inline);
    if (depth === 2) headings.push({ id, html: this.parser.parseInline(inline, this.parser.textRenderer) });
    return `<h${depth} id="${id}">${html}</h${depth}>\n`;
  };
  renderer.image = ({ href, text }) => `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async">`;
  renderer.paragraph = function ({ tokens: inline }) {
    const only = inline.length === 1 && inline[0].type === 'image' ? inline[0] : null;
    const video = only && only.href.match(/^https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)([\w-]+)/);
    return video ? `${renderVideo(video[1], only.text)}\n` : `<p>${this.parser.parseInline(inline)}</p>\n`;
  };

  return { html: marked.parser(tokens, { renderer }), headings };
}

function renderCards(posts, { rootPath, linkPath }) {
  return `<div class="blog-grid">${posts.map(post => `
				<a class="blog-item" href="${linkPath}${post.slug}.html">
					<div class="blog-img"><img src="${rootPath}${post.image}" data-max-width="800" alt="" loading="lazy" decoding="async"></div>
					<div class="blog-desc">
						<span class="blog-date">${post.month}${post.draft ? ' (draft)' : post.scheduled ? ' (scheduled)' : ''}</span>
						<h3>${escapeHtml(post.title)}</h3>
						<p>${escapeHtml(post.description)}</p>
					</div>
				</a>`).join('')}
			</div>`;
}

function renderSocialMeta({ title, description, type, url, image }) {
  return [
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta name="twitter:card" content="summary_large_image">'
  ].map(tag => `\t${tag}`).join('\n');
}

function renderNav(rootPath, activeId) {
  const isHome = activeId === 'home';
  const links = [
    ['Home', 'home'],
    ['About', 'about'],
    ['Work', 'work'],
    ['Blog', 'blog'],
    ['Experience', 'experience'],
    ['Projects', 'portfolio'],
    ['Contact', 'contact']
  ].map(([name, id]) => {
    const href = isHome ? `#${id}` : id === 'blog' ? `${rootPath}blog.html` : `/#${id}`;
    return `<li><a${id === activeId ? ' class="active"' : ''} href="${href}">${name}</a></li>`;
  }).join('');

  return `<nav class="primary-navigation" aria-label="Primary">
			<div class="container">
				<div class="logo">
					<a href="/">Joshua Mobley</a>
				</div>
				<button type="button" class="navbar-toggle" data-bs-toggle="collapse" data-bs-target="#site-navigation" aria-controls="site-navigation" aria-expanded="false">
					<span class="sr-only">Toggle navigation</span>
					<span class="icon-bar"></span>
					<span class="icon-bar"></span>
					<span class="icon-bar"></span>
				</button>
				<div id="site-navigation" class="navbar-collapse collapse">
					<ul class="navbar-nav">${links}</ul>
				</div>
			</div>
		</nav>`;
}

function renderHeader(title, subtitle, image) {
  return `		<div class="post-header" style="background-image: linear-gradient(rgba(20, 20, 20, 0.8), rgba(20, 20, 20, 0.8)), url('${image}');">
			<div class="container">
				<h1>${escapeHtml(title)}</h1>
				<p>${escapeHtml(subtitle)}</p>
			</div>
		</div>`;
}

function fillTemplate(values) {
  const template = fs.readFileSync(path.join(__dirname, 'blog-template.tpl'), 'utf8');
  return template.replace(/\{\{(\w+)\}\}/g, (match, name) => values[name]);
}

function renderPost(post, posts) {
  const canonical = `${siteUrl}/blog/${post.slug}.html`;
  const image = `${siteUrl}/${post.image}`;
  const title = escapeHtml(post.title);
  const description = escapeHtml(post.description);
  const { html, headings } = renderMarkdown(post.content);
  const hasToc = headings.length > 2;
  const toc = hasToc ? `
			<nav class="blog-sidebar" aria-label="On this page">
				<h2>On this page</h2>
				<ul class="toc-list">${headings.map(heading => `<li><a href="#${heading.id}">${heading.html}</a></li>`).join('')}</ul>
			</nav>` : '';
  const others = posts.filter(other => !other.unlisted && other !== post).slice(0, 3);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    author: { '@type': 'Person', name: 'Joshua Mobley', url: `${siteUrl}/` },
    datePublished: post.date,
    image: [image],
    mainEntityOfPage: canonical
  }).replace(/</g, '\\u003c');

  return fillTemplate({
    root: '../',
    nav: renderNav('../', 'blog'),
    headerImage: `../${post.image}`,
    title,
    description,
    canonical,
    meta: `${renderSocialMeta({ title, description, type: 'article', url: canonical, image })}\n\t<script type="application/ld+json">${jsonLd}</script>`,
    main: `${renderHeader(post.title, post.month, `../${post.image}`)}
		<div class="container post-layout${hasToc ? ' has-toc' : ''}">${toc}
			<article class="post-content" id="article">
${html}
			</article>
		</div>
		<section id="blog">
			<div class="container">
			<h2>More posts</h2>
			${renderCards(others, { rootPath: '../', linkPath: '' })}
			<p class="blog-more"><a href="../blog.html" class="btn btn-dark blog-removeunderline">View all posts</a></p>
			</div>
		</section>`
  });
}

function renderBlogIndex(posts) {
  const title = 'Blog';
  const description = 'Posts about game networking, performance and engine work.';
  const canonical = `${siteUrl}/blog.html`;

  return fillTemplate({
    root: '',
    nav: renderNav('', 'blog'),
    headerImage: 'assets/img/optimized/code.jpg',
    title,
    description,
    canonical,
    meta: `${renderSocialMeta({ title: `${title} | Joshua Mobley`, description, type: 'website', url: canonical, image: `${siteUrl}/assets/img/optimized/code.jpg` })}
	<script>
		(function () {
			const slug = ${JSON.stringify(oldPostKeys)}[new URLSearchParams(location.search).get('post')];
			if (slug) location.replace('blog/' + slug + '.html');
		})();
	</script>`,
    main: `${renderHeader(title, description, 'assets/img/optimized/code.jpg')}
		<section id="blog">
			<div class="container">
			${renderCards(posts, { rootPath: '', linkPath: 'blog/' })}
			</div>
		</section>`
  });
}

function renderHomePage(posts) {
  const { renderExperience, renderSelectedWork, renderProjects } = require('./home');
  const sections = {
    nav: renderNav('', 'home'),
    experience: renderExperience(),
    work: renderSelectedWork(),
    projects: renderProjects(),
    posts: renderCards(posts.slice(0, 3), { rootPath: '', linkPath: 'blog/' })
  };
  return fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    .replace(/<!-- build:(\w+) -->/g, (match, name) => {
      if (!sections[name]) throw new Error(`index.html: nothing to fill in for "${match}"`);
      return sections[name];
    });
}

async function writePage(name, html) {
  const withIcons = html.replace(/<!-- icon:([\w-]+) -->/g, (match, icon) => renderIcon(icon));
  const versioned = (await optimiseImages(withIcons, outputDir)).replace(/((?:href|src)="(?:\.\.\/)?)(assets\/[^"?]+\.(?:css|js))"/g, (match, start, file) => {
    const hash = crypto.createHash('md5').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
    return `${start}${file}?v=${hash}"`;
  });
  const file = path.join(outputDir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, versioned);
}

async function build({ includeUnpublished = false } = {}) {
  const posts = loadPosts(includeUnpublished);
  const listed = posts.filter(post => !post.unlisted);
  const pages = {
    'index.html': renderHomePage(listed),
    'blog.html': renderBlogIndex(listed)
  };
  for (const post of posts) pages[`blog/${post.slug}.html`] = renderPost(post, posts);

  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'assets'), path.join(outputDir, 'assets'), { recursive: true });
  for (const file of fs.readdirSync(root)) {
    if (/^google\w+\.html$/.test(file)) fs.copyFileSync(path.join(root, file), path.join(outputDir, file));
  }
  for (const [name, html] of Object.entries(pages)) await writePage(name, html);

  const urls = [`${siteUrl}/`, `${siteUrl}/blog.html`, ...listed.map(post => `${siteUrl}/blog/${post.slug}.html`)];
  fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(outputDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  return posts;
}

module.exports = { build, slugify, outputDir, postsDir, root };

if (require.main === module) {
  build().then(
    posts => console.log(`Built the site with ${posts.length} posts into _site.`),
    error => {
      console.error(error.message);
      process.exitCode = 1;
    }
  );
}
