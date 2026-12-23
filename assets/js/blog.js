(function () {
  const backToTop = document.getElementById('back-to-top');
  const tocLinks = [...document.querySelectorAll('.toc-list a')];
  const headings = tocLinks.map(link => document.getElementById(link.hash.slice(1)));

  function update() {
    backToTop.style.display = window.scrollY > 300 ? 'block' : 'none';
    let current = -1;
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top <= 130) current = i;
    });
    tocLinks.forEach((link, i) => link.classList.toggle('active', i === current));
  }

  backToTop.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
