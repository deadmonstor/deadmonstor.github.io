/* Creates a draft post: npm run new "My post title" */
const fs = require('fs');
const path = require('path');
const { postsDir, slugify } = require('./build');

const title = process.argv.slice(2).join(' ').trim();
const slug = slugify(title);
if (!slug) {
  console.error('Give it a title: npm run new "My post title"');
  process.exit(1);
}

const file = path.join(postsDir, `${slug}.md`);
if (fs.existsSync(file)) {
  console.error(`posts/${slug}.md already exists.`);
  process.exit(1);
}

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-');

fs.writeFileSync(file, `---
title: ${title}
date: ${today}
description: One sentence on what this post answers. Google shows this under the title.
image: assets/img/optimized/code.jpg
draft: true
---

## The problem

## What I found

## The fix
`);
console.log(`Created posts/${slug}.md

1. Run "npm run dev" to see it while you write
2. Change the description and image at the top
3. Delete the "draft: true" line when it's ready, then commit and push`);
