import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { trackEvent } from '../utils/analytics';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const loader = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))
  .map(match => match[1]).find(script => script.includes('"ysh9dnevu4"'));

test('Clarity loads the supplied project once on both production hostnames only', () => {
  assert.ok(loader);
  for (const hostname of ['ta7leel.pro', 'www.ta7leel.pro', 'localhost', '127.0.0.1', 'preview.netlify.app']) {
    const scripts: Array<{ src?: string; async?: boolean }> = [];
    const window = { location: { hostname } };
    const document = {
      createElement: () => ({}),
      getElementsByTagName: () => [{ parentNode: { insertBefore: (script: typeof scripts[number]) => scripts.push(script) } }],
    };
    runInNewContext(loader, { window, document });
    runInNewContext(loader, { window, document });
    if (['ta7leel.pro', 'www.ta7leel.pro'].includes(hostname)) {
      assert.equal(scripts.length, 1);
      assert.equal(scripts[0].src, 'https://www.clarity.ms/tag/ysh9dnevu4');
      assert.equal(Boolean(scripts[0].async), true);
    } else assert.equal(scripts.length, 0);
  }
});

test('recorded text is masked before any public or private React page mounts', () => {
  assert.match(html, /<body\b[^>]*data-clarity-mask="true"/);
  assert.doesNotMatch(html, /data-clarity-unmask="true"/);
  // Consent must come from actual user choices, never an unconditional grant.
  assert.doesNotMatch(loader || '', /consent(?:v2)?/);
});

test('Clarity receives event names only and remains independent of Google Analytics', () => {
  const calls: unknown[][] = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    clarity: (...args: unknown[]) => calls.push(args),
  } });
  try {
    trackEvent('support_click', { placement: 'footer', email: 'private@example.com' });
    trackEvent('reading_progress', { percent_scrolled: 25, active_seconds: 20 });
    trackEvent('reading_progress', { percent_scrolled: 90, active_seconds: 60 });
    trackEvent('login', { method: 'email' });
    assert.deepEqual(calls, [['event', 'support_click'], ['event', 'summary_deep_scroll']]);
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {
      gtag: () => { throw new Error('GA blocked'); },
      clarity: (...args: unknown[]) => calls.push(args),
    } });
    trackEvent('sign_up', { method: 'google' });
    assert.deepEqual(calls.at(-1), ['event', 'sign_up']);
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {
      clarity: () => { throw new Error('Clarity blocked'); },
    } });
    assert.doesNotThrow(() => trackEvent('share'));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
