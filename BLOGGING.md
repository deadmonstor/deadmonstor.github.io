# Writing a blog post

1. Copy an existing file from `assets/js/posts/` and give it a short key.
2. Update `title`, `date`, `author`, `headerImage`, `description`, and `content`.
3. Write the article in Markdown inside the `content` template literal. Existing HTML such as YouTube embeds is also supported.
4. Run `npm run build:blog`.
5. Open the generated file in `blog/` to check it, then commit the source post and generated page together.

The generator creates one static HTML page per post, updates `sitemap.xml`, and keeps `robots.txt` current. The source files remain the only files you need to edit for future posts.
