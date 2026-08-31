(function() {
  function loadBlogPost(postId) {
    const post = window.BLOG_POSTS[postId];
    const blogContentElement = document.getElementById('blog-content');
    const blogTitleElement = document.getElementById('blog-title');
    const blogMetaElement = document.getElementById('blog-meta');
    const headerElement = document.getElementById('header');

    if (post && blogContentElement && blogTitleElement && blogMetaElement && headerElement) {
        document.title = `${post.title} | Joshua Mobley`;
        blogTitleElement.textContent = post.title;
        blogMetaElement.textContent = `Posted on ${post.date}`;
        headerElement.style.backgroundImage = `url('${post.headerImage}')`;

        blogContentElement.dataset.markdown = post.content;
        renderMarkdown(blogContentElement, post.content);
        generateTableOfContents(blogContentElement);
        addEditFunctionality(blogContentElement);
    } else {
        if (blogTitleElement) blogTitleElement.textContent = 'Post Not Found';
        if (blogMetaElement) blogMetaElement.textContent = '';
        if (blogContentElement) blogContentElement.innerHTML = '<div style="text-align:center;padding:2em;"><h2>Sorry, this blog post could not be found.</h2><p>The link may be broken or the post has been removed. <a href=\'index.html#blog\'>Return to the blog list</a>.</p></div>';
        document.title = 'Post Not Found | Joshua Mobley';
    }
}

function renderMarkdown(element, markdown) {
    if (window.marked && window.Prism) {
        const htmlContent = marked.parse(markdown, { breaks: true });
        element.innerHTML = htmlContent;
        configureYoutubeEmbeds(element);
        setTimeout(() => Prism.highlightAllUnder(element), 0);
    } else {
        console.error("marked.js or Prism.js not loaded");
        element.innerHTML = "<p>Error rendering content (Markdown library not found).</p>";
    }
}

function configureYoutubeEmbeds(element) {
    element.querySelectorAll('img').forEach((image) => {
        image.loading = 'lazy';
        image.decoding = 'async';
    });
    element.querySelectorAll('iframe[src*="youtube.com/embed/"]').forEach((iframe) => {
        const url = new URL(iframe.src);
        url.searchParams.set('origin', 'https://deadmonstor.github.io');
        url.searchParams.set('widget_referrer', 'https://deadmonstor.github.io');
        iframe.src = url.toString();
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    });
}

function generateTableOfContents(contentElement) {
    const tocList = document.getElementById('toc-list');
    if (!tocList) return;

    tocList.innerHTML = '';
    const headers = contentElement.querySelectorAll('h1, h2');

    if (headers.length === 0) {
        const sidebar = document.querySelector('.blog-sidebar');
        if (sidebar) sidebar.style.display = 'none';
        return;
    }

    const usedIds = new Set();
    headers.forEach((header) => {
        const text = header.textContent;
        const baseId = text.toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'section';
        let id = baseId;
        let suffix = 2;
        while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
        usedIds.add(id);
        header.id = id;

        const li = document.createElement('li');
        li.classList.add(`toc-${header.tagName.toLowerCase()}`);
        const a = document.createElement('a');
        a.href = `#${id}`;
        a.textContent = text;
        
        a.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.getElementById(id);
            if (target) {
                // Find the absolute top position of the element relative to the document
                const rect = target.getBoundingClientRect();
                const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                const absoluteTargetTop = rect.top + scrollTop;
                
                window.scrollTo({
                    top: absoluteTargetTop - 110, // Increased offset to clear nav better
                    behavior: 'smooth'
                });
                history.pushState(null, null, `#${id}`);
            }
        });

        li.appendChild(a);
        tocList.appendChild(li);
    });

    // Add scroll spy for TOC
    window.addEventListener('scroll', () => {
        let current = '';
        headers.forEach(header => {
            // Check position relative to the viewport
            const rect = header.getBoundingClientRect();
            // If the header is near the top of the viewport
            if (rect.top <= 130) {
                current = header.id;
            }
        });

        const links = tocList.querySelectorAll('a');
        links.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

function addEditFunctionality(contentElement) {
    if (window.location.hostname !== 'localhost' && window.location.protocol !== 'file:') {
      return;
    }
    contentElement.addEventListener('click', function handleClick(event) {
        if (contentElement.querySelector('#markdown-editor-textarea')) {
            return;
        }

        const currentMarkdown = contentElement.dataset.markdown || '';

        const editorTextarea = document.createElement('textarea');
        editorTextarea.id = 'markdown-editor-textarea'; 
        editorTextarea.value = currentMarkdown;

        contentElement.innerHTML = '';
        contentElement.appendChild(editorTextarea);
        editorTextarea.focus();

        function autoResizeTextarea() {
            editorTextarea.style.height = 'auto';
            editorTextarea.style.height = editorTextarea.scrollHeight + 'px';
        }

        editorTextarea.addEventListener('input', autoResizeTextarea);
        autoResizeTextarea();

        editorTextarea.addEventListener('blur', function handleBlur() {
            const newMarkdown = editorTextarea.value;
            contentElement.dataset.markdown = newMarkdown;
            renderMarkdown(contentElement, newMarkdown);
        }, { once: true });

        editorTextarea.addEventListener('click', function(e) {
            e.stopPropagation();
        });

    });
}

document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    let postId = urlParams.get('post');

    if (!postId) {
        const firstKey = window.location.search.substring(1).split('&')[0].split('=')[0];
        if (firstKey && window.BLOG_POSTS && window.BLOG_POSTS[firstKey]) {
            postId = firstKey;
        } 
        else if (window.location.hash) {
            postId = window.location.hash.substring(1);
        }
    }

    if (postId) {
        loadBlogPost(postId);
    } else {
        const blogTitleElement = document.getElementById('blog-title');
        const blogMetaElement = document.getElementById('blog-meta');
        const blogContentElement = document.getElementById('blog-content');
        const headerElement = document.getElementById('header');
        const postSection = document.getElementById('post');
        const blogListTitle = document.getElementById('blog-list-title');
        if (blogTitleElement) blogTitleElement.textContent = 'Technical Blog';
        if (blogMetaElement) blogMetaElement.textContent = 'Game networking, performance, C++, and engine development.';
        if (headerElement) headerElement.style.backgroundImage = "url('assets/img/optimized/code.jpg')";
        if (postSection) postSection.hidden = true;
        if (blogListTitle) blogListTitle.textContent = 'All blog posts';
        if (blogContentElement) blogContentElement.replaceChildren();
        document.title = 'Technical Blog | Joshua Mobley';
    }
});
})();
