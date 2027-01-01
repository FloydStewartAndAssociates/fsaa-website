(() => {
  const script = document.currentScript;
  const base = new URL(".", script.src);
  script.insertAdjacentHTML("beforebegin", `<footer class="site-footer" id="footer">
    <div class="footer-main">
      <a class="footer-identity" href="#fsaa-page-top">
        <img src="${new URL('assets/fsaa-emblem.svg', base)}" alt="" width="48" height="29">
        <span>Floyd Stewart &amp; Associates</span>
      </a>
      <nav class="footer-links" aria-label="Footer navigation">
        <a href="${new URL('./#about', base)}">About</a>
        <a href="${new URL('./#brands', base)}">Our Brands</a>
        <a href="${new URL('./#insights', base)}">Insights</a>
        <a href="${new URL('./#contact', base)}">Contact</a>
      </nav>
      <a class="footer-top" href="#fsaa-page-top">Back to top <span class="footer-arrow" aria-hidden="true">↑</span></a>
    </div>
    <div class="footer-meta">
      <small>© 2026 Floyd Stewart &amp; Associates</small>
      ${document.getElementById('enquiry-form') ? '<button type="button" class="fs-privacy" aria-haspopup="dialog" aria-controls="fs-policy">Privacy policy</button>' : ''}
      <small>Internal review only</small>
    </div>
  </footer>`);
})();
