export const WEBSITE_MEASUREMENT_ID = 'G-8S0RPM3B4E';

type AnalyticsValue = string | number | boolean;
type AnalyticsParameters = Record<string, AnalyticsValue | undefined>;
type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  clarity?: (...args: unknown[]) => void;
};

const clarityEvents = new Set([
  'summary_view', 'support_click', 'summary_pdf_request', 'summary_print',
  'sign_up', 'share', 'bookmark_add',
]);

const parameterNames = new Set([
  'content_id', 'content_type', 'content_language', 'surface', 'method',
  'placement', 'element_name', 'element_type', 'link_path', 'link_domain',
  'percent_scrolled', 'active_seconds', 'file_extension', 'delivery_method',
  'result_count', 'search_length', 'category',
]);

/** Custom events always go to the website stream, even when other tags exist. */
export const trackEvent = (name: string, parameters: AnalyticsParameters = {}): void => {
  if (typeof window === 'undefined') return;
  const browser = window as AnalyticsWindow;
  if (typeof browser.gtag !== 'function' && typeof browser.clarity !== 'function') return;
  const safeParameters: Record<string, AnalyticsValue> = {};
  for (const [key, value] of Object.entries(parameters)) {
    if (!parameterNames.has(key) || value === undefined) continue;
    if (typeof value === 'number' && !Number.isFinite(value)) continue;
    safeParameters[key] = typeof value === 'string' ? value.slice(0, 100) : value;
  }
  try {
    if (typeof browser.gtag === 'function') {
      browser.gtag('event', name, { ...safeParameters, send_to: WEBSITE_MEASUREMENT_ID });
    }
  } catch {
    // Tracking failures must never interrupt a download, login, or navigation.
  }
  try {
    if (typeof browser.clarity !== 'function') return;
    if (clarityEvents.has(name)) browser.clarity('event', name);
    if (name === 'reading_progress' && safeParameters.percent_scrolled === 90) {
      browser.clarity('event', 'summary_deep_scroll');
    }
  } catch {
    // Clarity is optional and can be blocked independently of Google Analytics.
  }
};

/** Only catalog IDs and fixed route names are included, never query strings. */
export const safeAnalyticsPath = (pathname: string): string => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (/^\/(?:dashboard\/)?(?:ar\/)?summary\/[^/]+$/.test(path)) return path;
  if (/^\/(?:ar\/)?(?:categories|news|blog)\/[^/]+$/.test(path)) return path;
  const fixedPaths = new Set([
    '/', '/summaries', '/book-summaries', '/about', '/calculators', '/trade-analyzer',
    '/news', '/blog', '/connections', '/login', '/signup', '/privacy-policy', '/terms-of-use',
    '/dashboard', '/dashboard/discover', '/dashboard/library', '/dashboard/notes',
    '/dashboard/challenge', '/dashboard/downloads', '/dashboard/settings',
    '/dashboard/finance', '/dashboard/trading', '/dashboard/trade-analyzer',
  ]);
  if (fixedPaths.has(path)) return path;
  if (path.startsWith('/admin/') || path.startsWith('/dashboard/admin/')) return '/admin';
  if (path.startsWith('/dashboard/')) return '/dashboard';
  if (path.startsWith('/calculators/') || path.startsWith('/ar/tools/')) return '/calculators';
  return '/other';
};

export const isPrivateInteractionPath = (pathname: string): boolean => (
  /^\/(?:admin|dashboard)(?:\/|$)/.test(pathname)
  && !/^\/dashboard\/(?:ar\/)?summary\/[^/]+\/?$/.test(pathname)
);

const socialDomains: Record<string, string> = {
  'youtube.com': 'youtube', 'youtu.be': 'youtube', 'instagram.com': 'instagram',
  'pinterest.com': 'pinterest', 'facebook.com': 'facebook', 'tiktok.com': 'tiktok',
  'twitter.com': 'x', 'x.com': 'x', 'linkedin.com': 'linkedin',
  't.me': 'telegram', 'telegram.me': 'telegram',
};

export const describeAnalyticsLink = (href: string, origin: string) => {
  if (!href || href.startsWith('#')) return null;
  let url: URL;
  try { url = new URL(href, origin); } catch { return null; }
  if (!['https:', 'http:'].includes(url.protocol)) return null;
  const domain = url.hostname.replace(/^www\./, '');
  if (url.origin === origin || ['ta7leel.pro', 'www.ta7leel.pro'].includes(url.hostname)) {
    return { name: 'navigation_click', parameters: { link_path: safeAnalyticsPath(url.pathname) } };
  }
  if (domain === 'ko-fi.com') return { name: 'support_click', parameters: { link_domain: domain } };
  const platform = socialDomains[domain];
  if (platform) return { name: 'social_click', parameters: { link_domain: domain, method: platform } };
  return { name: 'external_link_click', parameters: { link_domain: domain } };
};

/** Text, form values, note contents, and financial inputs are never read. */
export const installClickTracking = (root: Document = document): (() => void) => {
  const onClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLElement>('a[href], button, [data-analytics-name]');
    if (!target || target.closest('[data-analytics-ignore]')
      || target.matches(':disabled, [aria-disabled="true"]')
      || isPrivateInteractionPath(window.location.pathname)) return;
    const placement = target.closest<HTMLElement>('[data-analytics-area]')?.dataset.analyticsArea
      || (target.closest('header') ? 'header' : target.closest('footer') ? 'footer' : 'page');
    const common = {
      placement, element_type: target.tagName.toLowerCase(),
      content_id: target.closest<HTMLElement>('[data-analytics-content-id]')?.dataset.analyticsContentId,
    };
    const elementName = target.dataset.analyticsName;
    if (target.tagName === 'A') {
      const description = describeAnalyticsLink(target.getAttribute('href') || '', window.location.origin);
      if (description) {
        const name = target.getAttribute('rel')?.split(/\s+/).includes('sponsored')
          ? 'affiliate_click' : description.name;
        trackEvent(name, { ...description.parameters, ...common, element_name: elementName });
      } else if (elementName) {
        trackEvent('ui_click', { ...common, element_name: elementName });
      }
    } else if (elementName) {
      trackEvent('ui_click', { ...common, element_name: elementName });
    }
  };
  root.addEventListener('click', onClick, true);
  return () => root.removeEventListener('click', onClick, true);
};

/** Visible scroll depth is a reading signal, not proof of completion. */
export class ReadingMilestones {
  private sent = new Set<number>();
  reached(percent: number, activeSeconds: number): number[] {
    if (activeSeconds < 10) return [];
    return [25, 50, 75, 90].filter(milestone => {
      if (percent < milestone || this.sent.has(milestone)) return false;
      this.sent.add(milestone);
      return true;
    });
  }
}
