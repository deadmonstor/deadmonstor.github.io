# Writing a blog post

First time on a new PC, run `npm install`.

1. `npm run new "My post title"` makes a draft in `posts/`.
2. `npm run dev` previews the site at http://localhost:8000/blog.html and refreshes when you save.
3. Write it. Fill in the `description` and `image` at the top.
4. Delete the `draft: true` line, then commit and push. GitHub builds and publishes it.

To publish it later, set `date` to a day in the future before you push. The site rebuilds every morning at about 7:17 UTC and the post appears on that day. Until then it's only in the preview, but anyone can still read it in the repo on GitHub. GitHub turns the morning rebuild off if the repo has no activity for 60 days, you can turn it back on in the Actions tab.

Drafts show in the preview but never get published. If a post has a mistake in the top block or a broken link, the publish fails and the live site stays as it was. You can see why in the Actions tab on GitHub.

The file name is the web address, so don't rename a post once it's live.

## Things you can put in a post

It's normal Markdown.

- Sections: `## Heading`. More than two of them gets an "On this page" list.
- Code: three backticks with `csharp`, `cpp`, `c`, `lua` or `protobuf` after them.
- Pictures: put the file in `assets/img/blog/`, then `![What the picture shows](../assets/img/blog/my-picture.png)`. They get shrunk for you, so big ones are fine.
- YouTube: `![What the video shows](https://youtu.be/VIDEO_ID)` on its own line.
- Another post: `[link text](file-name-of-the-post.html)`.

## The rest of the site

- Jobs and projects: `scripts/home.js`
- Everything else on the home page: `index.html`
- Blog layout: `scripts/blog-template.tpl` and `assets/css/blog.css`
- CV: replace `assets/CV.pdf` and `assets/CV.docx`

`_site` is the built site. Don't edit it, it gets replaced every time.
