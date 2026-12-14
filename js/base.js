/* For the pages in demo/ only. They use <base href="../"> so every css, js, img and page link keeps working from a
   subfolder. A <base> also re-points links that are only a hash ("#/member") to the site root, so this file keeps those on
   the page. It leaves the href text alone: the guided tour finds sidebar links by it. Load it first. */
(function () {
  'use strict';
  function here(h) { return location.pathname + location.search + h; }
  var replace = history.replaceState;
  history.replaceState = function (s, t, u) { return replace.call(history, s, t, typeof u === 'string' && u[0] === '#' ? here(u) : u); };
  function go(e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button > 1) return;
    e.preventDefault();
    var h = a.getAttribute('href');
    if (e.button === 1 || e.metaKey || e.ctrlKey || e.shiftKey) window.open(here(h), '_blank'); else location.hash = h;
  }
  addEventListener('click', go); addEventListener('auxclick', go);  /* on window: after the page's own handlers */
  /* GitHub Pages serves demo/dashboard.html at /demo/dashboard too: show the short address (not on local test servers) */
  if (/\.providea\.com\.au$/.test(location.hostname) && /\.html$/.test(location.pathname)) replace.call(history, history.state, '', location.pathname.slice(0, -5) + location.search + location.hash);
})();
