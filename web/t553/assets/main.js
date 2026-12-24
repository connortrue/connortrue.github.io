// Small progressive enhancements. The site works without JavaScript.
(function () {
  'use strict';

  // T-560: back link to the Bingerforge Studios main site (T-557).
  // Change BINGERFORGE_STUDIOS_URL once here to update every page on this site.
  var BINGERFORGE_STUDIOS_URL = 'https://bingerforge-studios-launch-t-557-private-8e2e6h-preview.freebuff.site';
  var siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    var backHome = document.createElement('a');
    backHome.className = 'back-home';
    backHome.href = BINGERFORGE_STUDIOS_URL;
    backHome.textContent = 'Back to Bingerforge Studios';
    backHome.style.cssText = 'display:block;max-width:820px;margin:0 auto;padding:10px 20px 0;color:#7fffd4;font-size:14px;font-weight:600;line-height:1.4;text-decoration:none';
    backHome.addEventListener('mouseenter', function () { backHome.style.textDecoration = 'underline'; });
    backHome.addEventListener('mouseleave', function () { backHome.style.textDecoration = 'none'; });
    siteHeader.insertBefore(backHome, siteHeader.firstChild);
  }

  // Mark the current section in the header navigation for screen readers.
  var path = location.pathname;
  var links = document.querySelectorAll('.site-nav a[href]');
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute('href');
    var isPosts = href === '/blog/' && (path === '/' || path.indexOf('/blog/') === 0);
    if (isPosts) {
      links[i].setAttribute('aria-current', 'page');
    }
  }

  // Copy the post link on post pages, with a polite status message.
  var button = document.querySelector('.copy-btn');
  var status = document.querySelector('.copy-status');
  if (!button || !status) return;

  button.addEventListener('click', function () {
    var url = location.href;
    function done(ok) {
      status.textContent = ok ? 'Post link copied.' : 'Could not copy. Copy the address bar link instead.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      return;
    }
    try {
      var field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'absolute';
      field.style.left = '-9999px';
      document.body.appendChild(field);
      field.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(field);
      done(ok);
    } catch (e) {
      done(false);
    }
  });
})();
