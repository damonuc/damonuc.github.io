/* Anonymous site interactions. See README.md for event meanings and limits. */
(function () {
  'use strict';

  if (window.location.hostname !== 'damonuc.github.io') return;

  var campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var pending = [];
  var sent = new Set();
  var errorCount = 0;

  function disabled() {
    try {
      return !!window.localStorage.getItem('umami.disabled');
    } catch (_) {
      return false;
    }
  }

  // Keep campaign attribution, but omit arbitrary query strings and fragments.
  function cleanUrl(value, campaigns) {
    if (!value) return value;
    try {
      var url = new URL(value, window.location.origin);
      var query = new URLSearchParams();
      if (campaigns) campaignKeys.forEach(function (key) {
        var item = url.searchParams.get(key);
        if (item) query.set(key, item.slice(0, 120));
      });
      return (url.origin === window.location.origin ? '' : url.origin) +
        url.pathname + (query.size ? '?' + query.toString() : '');
    } catch (_) {
      return '';
    }
  }

  // Defined before the deferred Umami tracker initializes, including pageviews.
  window.websiteAnalyticsBeforeSend = function (type, payload) {
    if (disabled()) return false;
    if (payload.url) payload.url = cleanUrl(payload.url, true);
    if (payload.referrer) payload.referrer = cleanUrl(payload.referrer, false);
    return payload;
  };

  function send(name, data) {
    if (disabled()) return false;
    if (!window.umami || typeof window.umami.track !== 'function') {
      // The tracker may load after this file; don't queue indefinitely if blocked.
      if (pending.length < 40) pending.push([name, data]);
      return true;
    }
    try {
      var request = window.umami.track(name, data || {});
      if (request && typeof request.catch === 'function') request.catch(function () {});
    } catch (_) { /* Analytics must never interrupt navigation. */ }
    return true;
  }

  function once(key, name, data) {
    if (sent.has(key)) return;
    if (send(name, data)) sent.add(key);
  }

  var retries = 0;
  var readyTimer = window.setInterval(function () {
    if (disabled()) pending = [];
    if (window.umami && typeof window.umami.track === 'function') {
      var queue = pending.splice(0);
      queue.forEach(function (event) { send(event[0], event[1]); });
      window.clearInterval(readyTimer);
    } else if (++retries >= 40) {
      pending = [];
      window.clearInterval(readyTimer);
    }
  }, 250);

  function area(element) {
    if (element.closest('.masthead')) return 'navigation';
    if (element.closest('.sidebar')) return 'sidebar';
    if (element.closest('footer')) return 'footer';
    return 'content';
  }

  function label(element) {
    return (element.getAttribute('aria-label') || element.textContent || '')
      .replace(/\s+/g, ' ').trim().slice(0, 100);
  }

  function click(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (!event.target || !event.target.closest) return;
    var link = event.target.closest('a[href]');
    if (link) {
      // Leave explicitly tagged events to Umami's own click handler.
      if (link.hasAttribute('data-umami-event')) return;
      var url;
      try { url = new URL(link.getAttribute('href'), window.location.href); }
      catch (_) { return; }
      if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
        send('contact-click', { method: url.protocol.slice(0, -1), area: area(link) });
        return;
      }
      if (!/^https?:$/.test(url.protocol)) return;
      var data = { target: cleanUrl(url.href, false), label: label(link), area: area(link) };
      var file = url.pathname.match(/\.(pdf|docx?|xlsx?|pptx?|zip|csv|txt|ipynb|r|py)$/i);
      if (file || link.hasAttribute('download')) {
        data.action = link.hasAttribute('download') ? 'download' : 'open';
        data.document = /Jianbin_Chen_CV\.pdf$/i.test(url.pathname) ? 'CV' :
          /Jianbin_Chen_JMP\.pdf$/i.test(url.pathname) ? 'Job market paper' : 'Other';
        send('file-click', data);
      } else if (url.origin !== window.location.origin) {
        send('outbound-click', data);
      } else if (url.pathname === window.location.pathname && url.hash) {
        data.target = url.pathname + url.hash.slice(0, 120);
        send('section-link-click', data);
      } else {
        send('navigation-click', data);
      }
      return;
    }
    var button = event.target.closest('button');
    if (button && !button.hasAttribute('data-umami-event')) {
      send('button-click', { label: label(button) || 'menu', area: area(button) });
    }
  }
  document.addEventListener('click', click);
  document.addEventListener('auxclick', click);

  var scrollScheduled = false;
  function scrollDepth() {
    scrollScheduled = false;
    if (document.visibilityState !== 'visible') return;
    var height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    var available = height - window.innerHeight;
    if (available <= 0) return;
    var depth = Math.min(100, Math.round(100 * window.scrollY / available));
    [25, 50, 75, 100].forEach(function (threshold) {
      if (depth >= threshold) once('scroll-' + threshold, 'scroll-depth', { percent: threshold });
    });
  }
  window.addEventListener('scroll', function () {
    if (!scrollScheduled) {
      scrollScheduled = true;
      window.requestAnimationFrame(scrollDepth);
    }
  }, { passive: true });

  // Heading visibility is a section exposure signal, not evidence of reading.
  if (window.IntersectionObserver) {
    var headings = document.querySelectorAll('.page__content h2, .page__content h3, .archive h2, .archive h3');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || document.visibilityState !== 'visible') return;
        var heading = entry.target;
        var key = 'section-' + Array.prototype.indexOf.call(headings, heading);
        once(key, 'section-view', { section: label(heading) });
        if (sent.has(key)) observer.unobserve(heading);
      });
    }, { threshold: 0.5 });
    headings.forEach(function (heading) { observer.observe(heading); });
  }

  // Count visible, recently active time, not time spent in a background tab.
  var lastActivity = performance.now();
  var lastTick = lastActivity;
  var activeSeconds = 0;
  ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(function (name) {
    window.addEventListener(name, function () { lastActivity = performance.now(); }, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    lastTick = performance.now();
    if (document.visibilityState === 'visible') lastActivity = lastTick;
  });
  var engagementTimer = window.setInterval(function () {
    var now = performance.now();
    if (document.visibilityState === 'visible' && now - lastActivity < 60000) {
      activeSeconds += Math.min((now - lastTick) / 1000, 2);
      [10, 30, 60, 120, 300].forEach(function (threshold) {
        if (activeSeconds >= threshold) once('time-' + threshold, 'active-time', { seconds: threshold });
      });
    }
    lastTick = now;
    if (activeSeconds >= 300) window.clearInterval(engagementTimer);
  }, 1000);

  // Small context snapshot; default Umami already records screen, language and OS.
  var navigation = performance.getEntriesByType('navigation')[0];
  var connection = navigator.connection;
  var context = {
    viewport: Math.round(window.innerWidth / 100) * 100 + 'x' + Math.round(window.innerHeight / 100) * 100,
    navigation: navigation ? navigation.type : 'unknown',
    color_scheme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    reduced_motion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };
  if (connection && connection.effectiveType) context.connection = connection.effectiveType;
  if (connection) context.save_data = !!connection.saveData;
  once('context', 'page-context', context);
  if (document.currentScript && document.currentScript.dataset.pageKind === 'not-found') {
    once('not-found', 'page-not-found');
  }

  // Only coarse error categories and resource paths, never messages or stacks.
  function reportError(kind, resource) {
    if (errorCount >= 3) return;
    var key = 'error-' + kind + '-' + (resource || '');
    if (sent.has(key)) return;
    var data = { kind: kind };
    if (resource) data.resource = resource;
    if (send('site-error', data)) { sent.add(key); errorCount++; }
  }
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target !== window) {
      var source = target.src || target.href;
      if (!source) return;
      try {
        var url = new URL(source, window.location.href);
        if (url.origin !== window.location.origin) return;
        reportError('resource-' + target.tagName.toLowerCase(), url.pathname);
      } catch (_) { /* Invalid resource URL. */ }
    } else {
      reportError('javascript');
    }
  }, true);
  window.addEventListener('unhandledrejection', function () { reportError('promise'); });
})();
