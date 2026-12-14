const CONSENT_KEY = "planify:analytics-consent";
const measurementId = process.env.REACT_APP_GA_MEASUREMENT_ID;
let loadPromise = null;

export const isAnalyticsConfigured = () => Boolean(measurementId);
export const hasAnalyticsConsent = () => localStorage.getItem(CONSENT_KEY) === "granted";
export const getAnalyticsConsentChoice = () => {
  const choice = localStorage.getItem(CONSENT_KEY);
  return choice === "granted" ? true : choice === "denied" ? false : null;
};

function sendPageView() {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", "page_view", {
    page_title: document.title,
    page_location: window.location.href,
  });
}

export function startAnalytics() {
  if (!isAnalyticsConfigured() || !hasAnalyticsConsent()) return Promise.resolve(false);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.onload = () => {
      window.gtag("js", new Date());
      window.gtag("config", measurementId, { send_page_view: false });
      sendPageView();
      resolve(true);
    };
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return loadPromise;
}

export function setAnalyticsConsent(granted) {
  localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  return granted ? startAnalytics() : Promise.resolve(false);
}

// The landing page has no authenticated account yet, so it saves a local
// choice. This sync happens after sign-in or from Profile, where the API can
// enforce the student's choice before accepting any product milestone.
export function syncAnalyticsConsent(granted) {
  return fetch("/analytics-consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ granted }),
  })
    .then((response) => response.ok)
    .catch(() => false);
}

export function trackEvent(name, parameters = {}) {
  if (!isAnalyticsConfigured() || !hasAnalyticsConsent() || typeof window.gtag !== "function") return;
  window.gtag("event", name, parameters);
}

// The first-beta funnel uses four milestone events only. This is separate from
// GA: it works even when GA is not configured, but never sends anything until
// the student has explicitly allowed analytics on the public landing page.
export function trackProductEvent(eventName) {
  if (!hasAnalyticsConsent()) return Promise.resolve(false);
  return fetch("/product-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventName }),
  })
    .then((response) => response.ok)
    .catch(() => false);
}
