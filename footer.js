(() => {
  const script = document.currentScript;
  const base = new URL(".", script.src);
  script.insertAdjacentHTML("beforebegin", `<footer class="site-footer" id="footer">
    <div class="footer-main">
      <a class="footer-identity" href="#fsaa-page-top">
        <img src="${new URL('assets/fsaa-logo.png', base)}" alt="" width="56" height="40">
        <span>Floyd Stewart &amp;<br>Associates</span>
      </a>
      <nav class="footer-links" aria-label="Footer navigation">
        <a href="${new URL('./#about', base)}">About</a>
        <a href="${new URL('./#brands', base)}">Our brands</a>
        <a href="${new URL('./#contact', base)}">Contact</a>
      </nav>
      <a class="footer-top" href="#fsaa-page-top">Back to top <span class="footer-arrow" aria-hidden="true">↑</span></a>
    </div>
    <div class="footer-meta">
      <small>© 2026 Floyd Stewart &amp; Associates</small>
      <small>Internal review only</small>
    </div>
  </footer>`);
})();
