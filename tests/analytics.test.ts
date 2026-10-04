import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WEBSITE_MEASUREMENT_ID, trackEvent, describeAnalyticsLink,
  safeAnalyticsPath, isPrivateInteractionPath, ReadingMilestones,
} from '../utils/analytics';

test('custom events target only the website stream and exclude unknown parameters', () => {
  const calls: unknown[][] = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { gtag: (...args: unknown[]) => calls.push(args) } });
  try {
    trackEvent('sign_up', { method: 'email', email: 'person@example.com', name: 'Person', value: 1000, send_to: 'G-OTHER' });
    assert.deepEqual(calls, [['event', 'sign_up', { method: 'email', send_to: WEBSITE_MEASUREMENT_ID }]]);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('an unavailable or throwing analytics client never breaks application actions', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  try {
    Reflect.deleteProperty(globalThis, 'window');
    assert.doesNotThrow(() => trackEvent('sign_up'));
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
    assert.doesNotThrow(() => trackEvent('sign_up'));
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { gtag: () => { throw new Error('blocked'); } } });
    assert.doesNotThrow(() => trackEvent('sign_up'));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('social and support links are distinct from navigation and reveal no query values', () => {
  const origin = 'https://www.ta7leel.pro';
  assert.deepEqual(describeAnalyticsLink('https://ko-fi.com/ta7leel?email=person@example.com', origin), {
    name: 'support_click', parameters: { link_domain: 'ko-fi.com' },
  });
  assert.deepEqual(describeAnalyticsLink('https://www.instagram.com/ta7leel007', origin), {
    name: 'social_click', parameters: { link_domain: 'instagram.com', method: 'instagram' },
  });
  assert.deepEqual(describeAnalyticsLink('/summaries?search=private&email=person@example.com', origin), {
    name: 'navigation_click', parameters: { link_path: '/summaries' },
  });
  assert.equal(describeAnalyticsLink('#quick-brief', origin), null);
  assert.equal(describeAnalyticsLink('mailto:person@example.com', origin), null);
  assert.equal(describeAnalyticsLink('javascript:alert(1)', origin), null);
  assert.deepEqual(describeAnalyticsLink('https://instagram.com.evil.example/?secret=abc', origin), {
    name: 'external_link_click', parameters: { link_domain: 'instagram.com.evil.example' },
  });
});

test('private record paths collapse while public content paths stay useful', () => {
  assert.equal(safeAnalyticsPath('/dashboard/finance/private-account-id'), '/dashboard');
  assert.equal(safeAnalyticsPath('/admin/news/private-draft-id'), '/admin');
  assert.equal(safeAnalyticsPath('/dashboard/admin/feedback'), '/admin');
  assert.equal(safeAnalyticsPath('/summary/atomic-habits/'), '/summary/atomic-habits');
  assert.equal(isPrivateInteractionPath('/dashboard/trading'), true);
  assert.equal(isPrivateInteractionPath('/admin/news'), true);
  assert.equal(isPrivateInteractionPath('/dashboard/summary/atomic-habits'), false);
  assert.equal(isPrivateInteractionPath('/dashboard/ar/summary/atomic-habits'), false);
});

test('reading milestones need engaged time, emit once, and reset per visit', () => {
  const visit = new ReadingMilestones();
  assert.deepEqual(visit.reached(90, 2), []);
  assert.deepEqual(visit.reached(24, 10), []);
  assert.deepEqual(visit.reached(50, 10), [25, 50]);
  assert.deepEqual(visit.reached(50, 20), []);
  assert.deepEqual(visit.reached(90, 30), [75, 90]);
  assert.deepEqual(visit.reached(100, 60), []);
  assert.deepEqual(new ReadingMilestones().reached(25, 10), [25]);
});
