export type HackstartTrackEvent =
  | 'pageview'
  | 'preview_read'
  | 'cta_click'
  | 'register_start'
  | 'register_success'
  | 'checkout_start'
  | 'redeem_attempt'
  | 'client_error';

const ATTRIBUTION_KEY = 'hs_attribution';
const AFF_CODE_KEY = 'hs_aff_code';

let telemetryEndpoint = 'https://hackadmin.hackweek.org/api/hackstart/public-track';
let lastTrackedPageview = '';
let lastTrackedPageviewAt = 0;

export function configureHackstartTelemetry(hackadminBaseUrl?: string): void {
  const trimmed = String(hackadminBaseUrl || '').trim().replace(/\/$/, '');
  if (trimmed) {
    telemetryEndpoint = `${trimmed}/api/hackstart/public-track`;
  }
}

export function captureAttributionFromLocation(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source')?.trim() || '';
    const utmCampaign = params.get('utm_campaign')?.trim() || '';
    const utmMedium = params.get('utm_medium')?.trim() || '';
    const ref = (params.get('ref') || params.get('aff') || params.get('aff_code') || '').trim();
    if (ref) {
      window.sessionStorage.setItem(AFF_CODE_KEY, ref.slice(0, 64));
    }
    const parts: string[] = [];
    if (utmSource) parts.push(`utm_source=${utmSource}`);
    if (utmMedium) parts.push(`utm_medium=${utmMedium}`);
    if (utmCampaign) parts.push(`utm_campaign=${utmCampaign}`);
    if (ref) parts.push(`ref=${ref}`);
    if (parts.length > 0) {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, parts.join('&').slice(0, 200));
    }
  } catch {
    // Ignore storage failures in restricted browsers.
  }
}

export function getCapturedAttribution(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(ATTRIBUTION_KEY) || '';
  } catch {
    return '';
  }
}

export function getCapturedAffCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(AFF_CODE_KEY) || '';
  } catch {
    return '';
  }
}

export function buildAttributedSourcePage(currentPath: string): string {
  const base = (currentPath || '/membership/').slice(0, 320);
  const attr = getCapturedAttribution();
  if (!attr || base.includes(attr)) return base;
  return `${base}${base.includes('?') ? '&' : '?'}${attr}`.slice(0, 480);
}

export function trackHackstartEvent(
  event: HackstartTrackEvent,
  options: {path?: string; title?: string; detail?: string} = {},
): void {
  if (typeof window === 'undefined' || !telemetryEndpoint) return;
  const path = (options.path || `${window.location.pathname}${window.location.search}`).slice(0, 240);
  if (event === 'pageview') {
    const now = Date.now();
    if (path === lastTrackedPageview && now - lastTrackedPageviewAt < 5000) return;
    lastTrackedPageview = path;
    lastTrackedPageviewAt = now;
  }
  const source = getCapturedAttribution() || (typeof document !== 'undefined' && document.referrer ? (() => {
    try {
      const host = new URL(document.referrer).hostname;
      return host && host !== window.location.hostname ? `ref:${host}` : '';
    } catch {
      return '';
    }
  })() : '');

  const payload = JSON.stringify({
    event,
    path,
    title: (options.title || (typeof document !== 'undefined' ? document.title : '')).slice(0, 120),
    source: source.slice(0, 80),
    detail: (options.detail || '').slice(0, 300),
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], {type: 'application/json'});
      if (navigator.sendBeacon(telemetryEndpoint, blob)) return;
    }
  } catch {
    // Fall back to keepalive fetch.
  }

  void fetch(telemetryEndpoint, {
    method: 'POST',
    credentials: 'omit',
    keepalive: true,
    headers: {'Content-Type': 'application/json'},
    body: payload,
  }).catch(() => undefined);
}
