import { Platform } from 'react-native';

export type CookieConsent = 'accepted' | 'essential';

const CONSENT_KEY = 'suman_cookie_consent';
const PLAUSIBLE_DOMAIN = process.env.EXPO_PUBLIC_PLAUSIBLE_DOMAIN ?? '';

function isBrowser(): boolean {
  return Platform.OS === 'web' && typeof window !== 'undefined';
}

export function getCookieConsent(): CookieConsent | null {
  if (!isBrowser()) return null;
  try {
    const val = window.localStorage.getItem(CONSENT_KEY);
    return val === 'accepted' || val === 'essential' ? val : null;
  } catch {
    return null;
  }
}

export function setCookieConsent(choice: CookieConsent): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Ignore storage quota / private mode restrictions
  }
  if (choice === 'accepted') {
    initAnalytics();
  }
}

export function initAnalytics(): void {
  if (!isBrowser() || getCookieConsent() !== 'accepted') return;
  if (!PLAUSIBLE_DOMAIN) return;
  if (document.querySelector('script[data-suman-analytics="plausible"]')) return;

  const script = document.createElement('script');
  script.defer = true;
  script.dataset.domain = PLAUSIBLE_DOMAIN;
  script.dataset.sumanAnalytics = 'plausible';
  script.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(script);
}

export function trackEvent(name: string, props?: Record<string, string | number>): void {
  if (!isBrowser() || getCookieConsent() !== 'accepted') return;
  const w = window as unknown as {
    plausible?: (event: string, opts?: { props?: Record<string, string | number> }) => void;
  };
  w.plausible?.(name, props ? { props } : undefined);
}
