export const COOKIE_CONSENT_KEY = 'tabularis-cookie-consent';
export const COOKIE_CONSENT_CHANGED = 'tabularis:cookie-consent-changed';

export type CookiePrefs = {
    measurement: boolean;
    marketing: boolean;
};

export function readCookiePrefs(): CookiePrefs | null {
    try {
        const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (!raw) return null;
        const prefs = JSON.parse(raw);
        if (
            prefs?.necessary !== true ||
            typeof prefs.measurement !== 'boolean' ||
            typeof prefs.marketing !== 'boolean'
        ) {
            return null;
        }
        return {measurement: prefs.measurement, marketing: prefs.marketing};
    } catch {
        return null;
    }
}

export function saveCookiePrefs(prefs: CookiePrefs) {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({necessary: true, ...prefs}));
    // The browser only fires 'storage' in other tabs.
    window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGED));
}
