/*
 * Build the blog from the files in assets/js/posts.
 * Run with: node scripts/generate-blog.js
 *
 * Each post file remains a small, easy-to-edit JavaScript object containing
 * title, date, description, headerImage, and Markdown content.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const postsDir = path.join(root, 'assets', 'js', 'posts');
const outputDir = path.join(root, 'blog');
const siteUrl = 'https://deadmonstor.github.io';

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

function inlineMarkdown(value) {
  return value
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function markdownToHtml(markdown) {
  const lines = markdown.trim().split(/\r?\n/);
  const output = [];
  let paragraph = [];
  let list = null;
  let code = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (!list) return;
    output.push(`<${list.type}>${list.items.map(item => `<li>${inlineMarkdown(item)}</li>`).join('')}</${list.type}>`);
    list = null;
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (code) {
        output.push(`<pre><code class="language-${code.language}">${escapeHtml(code.lines.join('\n'))}</code></pre>`);
        code = null;
      } else {
        flushParagraph();
        flushList();
        code = { language: line.trim().slice(3) || 'text', lines: [] };
      }
      continue;
    }
    if (code) {
      code.lines.push(line);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    if (/^<.*>/.test(line.trim())) {
      flushParagraph();
      flushList();
      output.push(line.trim());
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.min(heading[1].length, 6);
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }
    const bullet = line.match(/^\s*[*-]\s+(.*)$/);
    if (bullet) {
      flushParagraph();
      if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; }
      list.items.push(bullet[1]);
      continue;
    }
    const numbered = line.match(/^\s*\d+\.\s+(.*)$/);
    if (numbered) {
      flushParagraph();
      if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; }
      list.items.push(numbered[1]);
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();
  if (code) output.push(`<pre><code class="language-${code.language}">${escapeHtml(code.lines.join('\n'))}</code></pre>`);
  return output.join('\n');
}

function configureYoutubeEmbeds(html) {
  return html.replace(/src="(https:\/\/www(?:-nocookie)?\.youtube\.com\/embed\/[^"?]+(?:\?[^" ]*)?)"/g, (match, url) => {
    const separator = url.includes('?') ? '&' : '?';
    return `src="${url}${separator}origin=https%3A%2F%2Fdeadmonstor.github.io&widget_referrer=https%3A%2F%2Fdeadmonstor.github.io" referrerpolicy="strict-origin-when-cross-origin"`;
  });
}

function loadPosts() {
  const posts = [];
  const files = fs.readdirSync(postsDir).filter(file => file.endsWith('.js')).sort();
  for (const file of files) {
    const context = { window: { BLOG_POSTS: {} } };
    vm.runInNewContext(fs.readFileSync(path.join(postsDir, file), 'utf8'), context, { filename: file });
    for (const [key, post] of Object.entries(context.window.BLOG_POSTS)) {
      posts.push({ ...post, key, slug: post.slug || slugify(post.title) });
    }
  }
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

function relatedPosts(posts, current) {
  const cards = posts.filter(post => post.key !== current.key).slice(0, 6);
  let html = '';
  cards.forEach((post, index) => {
    if (index % 3 === 0) {
      if (index > 0) html += '</div>';
      html += `<div class="row${index > 0 ? ' related-blog-row' : ''}">`;
    }
    const image = `../${post.headerImage}`;
    const imageStyle = post.title.includes('Garry') ? ' style="height: 240px"' : '';
    html += `<div class="col-md-4 col-sm-6"><div class="blog-item"><a href="${post.slug}.html" class="blog-img"><img src="${image}" alt="${escapeHtml(post.title)}" loading="lazy" decoding="async"${imageStyle}></a><div class="blog-desc"><h4>${escapeHtml(post.title)}</h4><p>${escapeHtml(post.description)}</p><a href="${post.slug}.html" aria-label="${escapeHtml(post.title)}: View Blog" class="btn btn-dark blog-removeunderline">View Blog</a></div></div></div>`;
  });
  if (cards.length) html += '</div>';
  return html;
}

function renderPage(post, posts, baseTemplate) {
  const canonical = `${siteUrl}/blog/${post.slug}.html`;
  const image = `${siteUrl}/${post.headerImage}`;
  const title = `${escapeHtml(post.title)} | Joshua Mobley`;
  const description = escapeHtml(post.description);
  const article = configureYoutubeEmbeds(markdownToHtml(post.content))
    .replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
  const header = `\t<div id="header" style="background-image: url('${post.headerImage}'); position: relative; margin-top: 90px;">\n\t\t<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(20,20,20,0.85); z-index: 1;"></div>\n\t\t<div class="overlay-blog" style="position: relative; z-index: 2;">\n\t\t\t<div class="container"><div class="row"><div class="col-lg-8 col-lg-offset-2 col-md-10 col-md-offset-1">\n\t\t\t\t<div class="post-heading text-center"><h1 class="f-white" id="blog-title">${escapeHtml(post.title)}</h1><span class="meta" id="blog-meta">Posted on ${escapeHtml(post.date)}</span></div>\n\t\t\t</div></div></div>\n\t\t</div>\n\t</div>`;
  const sidebar = `<nav class="blog-sidebar" aria-label="Article contents"><h2>On this page</h2><ul class="toc-list"><li><a href="#article">${escapeHtml(post.title)}</a></li></ul></nav>`;
  const otherPosts = relatedPosts(posts, post);
  let page = baseTemplate
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta name="description"\s+content="[^"]*">/, `<meta name="description" content="${description}">`)
    .replace('</head>', `\t<link rel="preconnect" href="https://fonts.googleapis.com">\n\t<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n\t<meta name="author" content="Joshua Mobley">\n\t<meta property="og:title" content="${title}">\n\t<meta property="og:description" content="${description}">\n\t<meta property="og:type" content="article">\n\t<meta property="og:url" content="${canonical}">\n\t<meta property="og:image" content="${image}">\n\t<meta name="twitter:card" content="summary_large_image">\n\t<meta name="twitter:title" content="${title}">\n\t<meta name="twitter:description" content="${description}">\n\t<meta name="twitter:image" content="${image}">\n\t<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.description, author: { '@type': 'Person', name: 'Joshua Mobley', url: siteUrl + '/' }, datePublished: post.date, image: [image], mainEntityOfPage: canonical })}</script>\n</head>`)
    .replace("<div id=\"header\" style=\"background-image: url(''); position: relative; margin-top: 90px;\">", `<div id="header" style="background-image: url('${post.headerImage}'); position: relative; margin-top: 90px;">`)
    .replace('<h1 class="f-white" id="blog-title">Loading...</h1>', `<h1 class="f-white" id="blog-title">${escapeHtml(post.title)}</h1>`)
    .replace('<span class="meta" id="blog-meta">Loading...</span>', `<span class="meta" id="blog-meta">Posted on ${escapeHtml(post.date)}</span>`)
    .replace(/<nav class="blog-sidebar">[\s\S]*?<\/nav>/, sidebar)
    .replace(/<article class="post-content" id="blog-content">\s*<\/article>/, `<article class="post-content" id="article">${article}</article>`)
    .replace('<div id="blog-list"></div>', otherPosts)
    .replace(/\s*<script src="assets\/js\/blog-posts\.js"><\/script>/, '')
    .replace(/\s*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/marked\/marked\.min\.js"><\/script>/, '')
    .replace(/\s*<script src="assets\/js\/blog-loader\.js"><\/script>/, '');
  // Generated pages live one directory below the site root.
  return page.replace(/(href|src)="assets\//g, '$1="../assets/')
    .replace(/href="index\.html/g, 'href="../index.html')
    .replace(/url\('assets\//g, "url('../assets/")
    .replace(/src="https:\/\/www\.youtube/g, 'src="https://www.youtube');
}

const posts = loadPosts();
fs.mkdirSync(outputDir, { recursive: true });
const template = fs.readFileSync(path.join(root, 'blog.html'), 'utf8');
for (const post of posts) {
  fs.writeFileSync(path.join(outputDir, `${post.slug}.html`), renderPage(post, posts, template));
}

const urls = [siteUrl + '/', ...posts.map(post => `${siteUrl}/blog/${post.slug}.html`)];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Generated ${posts.length} blog pages, sitemap.xml, and robots.txt.`);
