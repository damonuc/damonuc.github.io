const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/js/analytics.js', 'utf8');

function setup(options = {}) {
  const events = [];
  const handlers = {};
  const timers = new Map();
  const storage = new Map();
  let clock = 0;
  let observer;
  if (options.disabled) storage.set('umami.disabled', '1');
  const listen = (name, callback) => (handlers[name] ||= []).push(callback);
  const window = {
    location: { hostname: options.hostname || 'damonuc.github.io', origin: 'https://damonuc.github.io',
      href: 'https://damonuc.github.io/research/', pathname: '/research/' },
    localStorage: { getItem: key => storage.get(key) || null },
    innerWidth: 1024, innerHeight: 800, scrollY: 0,
    addEventListener: listen,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: callback => callback(),
    setInterval: (callback, ms) => { const id = {}; timers.set(id, { callback, ms }); return id; },
    clearInterval: id => timers.delete(id),
    umami: options.blocked ? undefined : { track: (name, data) => { events.push({ name, data }); return Promise.resolve(); } },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; observer = this; }
      observe() {}
      unobserve() {}
    }
  };
  const heading = { textContent: 'Job Market Paper', getAttribute: () => null };
  const document = {
    visibilityState: 'visible',
    documentElement: { scrollHeight: 1600 }, body: { scrollHeight: 1600 },
    currentScript: { dataset: { pageKind: options.notFound ? 'not-found' : 'page' } },
    querySelectorAll: () => [heading], addEventListener: listen
  };
  vm.runInNewContext(source, { window, document, navigator: {}, performance: {
    now: () => clock, getEntriesByType: () => [{ type: 'navigate' }]
  }, IntersectionObserver: window.IntersectionObserver, URL, URLSearchParams, Set });
  function fire(name, event = {}) {
    event.type = name;
    (handlers[name] || []).forEach(callback => callback(event));
  }
  function tick(seconds) {
    for (let i = 0; i < seconds; i++) {
      clock += 1000;
      [...timers.values()].filter(timer => timer.ms === 1000).forEach(timer => timer.callback());
    }
  }
  function link(href, download = false, location = 'content') {
    const element = {
      textContent: 'Read PDF',
      getAttribute: key => key === 'href' ? href : null,
      hasAttribute: key => key === 'download' && download,
      closest: selector => selector === 'a[href]' ? element :
        selector === '.masthead' && location === 'navigation' ? element : null
    };
    return element;
  }
  return { window, document, storage, events, fire, tick, link, timers, heading,
    observer: () => observer,
    ready: () => [...timers.values()].filter(timer => timer.ms === 250).forEach(timer => timer.callback()) };
}

test('file open and download are distinct; cache query is not collected', () => {
  const s = setup();
  s.fire('click', { target: s.link('/files/Jianbin_Chen_CV.pdf?v=123') });
  s.fire('click', { target: s.link('/files/Jianbin_Chen_CV.pdf?v=123', true) });
  const files = s.events.filter(event => event.name === 'file-click');
  assert.equal(files.length, 2);
  assert.equal(files[0].data.document, 'CV');
  assert.equal(files[0].data.action, 'open');
  assert.equal(files[1].data.action, 'download');
  assert.equal(files[0].data.target, '/files/Jianbin_Chen_CV.pdf');
});

test('contacts, outbound, anchors and navigation are classified without changing clicks', () => {
  const s = setup();
  s.fire('click', { target: s.link('mailto:someone@example.com?body=private') });
  s.fire('auxclick', { target: s.link('https://github.com/damonuc?token=secret#fragment'), button: 1 });
  s.fire('auxclick', { target: s.link('https://example.com/'), button: 2 });
  s.fire('click', { target: s.link('#publication') });
  s.fire('click', { target: s.link('/cv/', false, 'navigation') });
  assert.deepEqual(s.events.slice(1).map(event => event.name),
    ['contact-click', 'outbound-click', 'section-link-click', 'navigation-click']);
  assert.equal(s.events[4].data.area, 'navigation');
  assert.ok(!JSON.stringify(s.events).includes('secret'));
  assert.ok(!JSON.stringify(s.events).includes('someone@example.com'));
});

test('the existing local opt-out suppresses all custom events and default payloads', () => {
  const s = setup({ disabled: true });
  s.fire('click', { target: s.link('/cv/') });
  s.tick(35);
  assert.equal(s.events.length, 0);
  assert.equal(s.window.websiteAnalyticsBeforeSend('event', { url: '/' }), false);
});

test('opt-out applied after load discards queued events', () => {
  const s = setup({ blocked: true });
  s.fire('click', { target: s.link('/cv/') });
  s.storage.set('umami.disabled', '1');
  s.window.umami = { track: (...event) => s.events.push(event) };
  s.ready();
  assert.equal(s.events.length, 0);
});

test('URLs preserve UTM attribution and remove other query parameters and hashes', () => {
  const s = setup();
  const payload = s.window.websiteAnalyticsBeforeSend('event', {
    url: '/?utm_source=linkedin&email=private@example.com#secret',
    referrer: 'https://example.org/jobs?token=secret#hidden'
  });
  assert.equal(payload.url, '/?utm_source=linkedin');
  assert.equal(payload.referrer, 'https://example.org/jobs');
});

test('scroll thresholds and visible headings are emitted only once per page', () => {
  const s = setup();
  s.window.scrollY = 800;
  s.fire('scroll'); s.fire('scroll');
  s.observer().callback([{ isIntersecting: true, target: s.heading }]);
  s.observer().callback([{ isIntersecting: true, target: s.heading }]);
  assert.deepEqual(s.events.filter(event => event.name === 'scroll-depth').map(event => event.data.percent), [25, 50, 75, 100]);
  assert.equal(s.events.filter(event => event.name === 'section-view').length, 1);
});

test('background and idle time are excluded; engagement milestones do not repeat', () => {
  const s = setup();
  s.tick(10);
  s.document.visibilityState = 'hidden'; s.fire('visibilitychange'); s.tick(100);
  assert.deepEqual(s.events.filter(event => event.name === 'active-time').map(event => event.data.seconds), [10]);
  s.document.visibilityState = 'visible'; s.fire('visibilitychange'); s.tick(80);
  assert.deepEqual(s.events.filter(event => event.name === 'active-time').map(event => event.data.seconds), [10, 30, 60]);
  s.tick(100);
  assert.equal(s.events.filter(event => event.name === 'active-time').length, 3);
});

test('fault reports are deduplicated, capped, and contain no exception text', () => {
  const s = setup();
  s.fire('error', { target: s.window, message: 'private exception' });
  s.fire('error', { target: s.window, message: 'different exception' });
  for (let i = 0; i < 5; i++) s.fire('error', { target: {
    tagName: 'IMG', src: 'https://damonuc.github.io/images/' + i + '.png?token=secret'
  } });
  const errors = s.events.filter(event => event.name === 'site-error');
  assert.equal(errors.length, 3);
  assert.ok(!JSON.stringify(errors).includes('private'));
  assert.ok(!JSON.stringify(errors).includes('secret'));
});

test('development hosts do not collect; 404 pages are distinguished', () => {
  assert.equal(setup({ hostname: 'localhost' }).events.length, 0);
  assert.equal(setup({ notFound: true }).events.filter(event => event.name === 'page-not-found').length, 1);
});

test('blocking the tracker does not break navigation or throw errors', () => {
  const s = setup({ blocked: true });
  for (let i = 0; i < 100; i++) s.fire('click', { target: s.link('/cv/') });
  s.tick(35);
  assert.equal(s.events.length, 0);
  s.window.umami = { track: () => { throw new Error('network failed'); } };
  assert.doesNotThrow(() => s.ready());
});
