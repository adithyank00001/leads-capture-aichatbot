import { publicConfig } from "@/lib/config";
import {
  getBrowserTestEventCode,
  setPixelUserData,
  track,
} from "@/lib/fbpixel";
import { ensureBrowserFbcCookie, readBrowserMetaClickIds } from "@/lib/meta/fbc";
import { getMetaPageContentName } from "@/lib/meta/public-pages";
import { getOrCreateBrowserMetaVisitorId } from "@/lib/meta/visitor-id";

export type BrowserTrackableEvent =
  | "PageView"
  | "ViewContent"
  | "InitiateCheckout"
  | "Contact";

function createEventId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

function currentPageUrl(): string {
  if (typeof window === "undefined") {
    return publicConfig.appUrl;
  }

  return window.location.href;
}

function resolvePathnameForPageView(eventSourceUrl?: string): string {
  const trimmed = eventSourceUrl?.trim();
  if (trimmed) {
    try {
      if (trimmed.startsWith("/")) {
        return trimmed.split("?")[0]?.split("#")[0] || "/";
      }
      return new URL(trimmed).pathname || "/";
    } catch {
      // fall through to window
    }
  }

  if (typeof window !== "undefined") {
    return window.location.pathname || "/";
  }

  return "/";
}

/**
 * Forward an event to CAPI only (same-origin /api/meta/events).
 * Used when the browser Pixel event was already queued early with this event_id.
 * Never throws; never blocks the UI.
 */
export type BrowserTrackUserData = {
  email?: string | null;
  phone?: string | null;
  visitorId?: string | null;
};

function dispatchCapiBeacon(payload: string): void {
  void fetch("/api/meta/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
    credentials: "same-origin",
  }).catch(() => {
    // CAPI forward must never break the page.
  });
}

export function forwardCapiEvent(
  eventName: BrowserTrackableEvent,
  eventId: string,
  params: Record<string, unknown> = {},
  eventSourceUrl?: string,
  userData?: BrowserTrackUserData,
  testEventCode?: string | null,
): void {
  const trimmedId = eventId.trim();
  if (!trimmedId) {
    return;
  }

  const sourceUrl = eventSourceUrl?.trim() || currentPageUrl();
  const email = userData?.email?.trim().toLowerCase() || null;
  const phone = userData?.phone?.trim() || null;
  const visitorId =
    userData?.visitorId?.trim() || getOrCreateBrowserMetaVisitorId() || null;
  const testCode = testEventCode?.trim() || getBrowserTestEventCode();

  const buildBody = (clickIds: { fbp?: string; fbc?: string }) =>
    JSON.stringify({
      eventName,
      eventId: trimmedId,
      eventSourceUrl: sourceUrl,
      ...(testCode ? { testEventCode: testCode } : {}),
      ...(Object.keys(params).length > 0 ? { customData: params } : {}),
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      ...(visitorId ? { visitorId } : {}),
      ...(clickIds.fbp ? { fbp: clickIds.fbp } : {}),
      ...(clickIds.fbc ? { fbc: clickIds.fbc } : {}),
    });

  let clickIds: { fbp?: string; fbc?: string } = {};
  try {
    ensureBrowserFbcCookie();
    clickIds = readBrowserMetaClickIds();
  } catch {
    // Cookie write must never break tracking.
  }

  // Lock the clean landing/snapshot fbc before waiting for fbevents.js to set _fbp.
  const lockedFbc = clickIds.fbc;

  // If fbevents.js hasn't set _fbp yet on initial PageView/ViewContent, wait briefly so CAPI captures fbp.
  if (
    !clickIds.fbp &&
    typeof window !== "undefined" &&
    (eventName === "PageView" || eventName === "ViewContent")
  ) {
    let sent = false;

    const flush = () => {
      if (sent) return;
      sent = true;
      window.clearInterval(pollId);
      window.clearTimeout(timeoutId);
      window.removeEventListener("pagehide", flush);
      try {
        ensureBrowserFbcCookie();
        clickIds = readBrowserMetaClickIds();
      } catch {
        // ignore
      }
      try {
        dispatchCapiBeacon(
          buildBody({
            fbp: clickIds.fbp,
            fbc: lockedFbc ?? clickIds.fbc,
          }),
        );
      } catch {
        // ignore
      }
    };

    window.addEventListener("pagehide", flush, { once: true });
    const pollId = window.setInterval(() => {
      try {
        if (readBrowserMetaClickIds().fbp) {
          flush();
        }
      } catch {
        // ignore
      }
    }, 100);
    const timeoutId = window.setTimeout(flush, 900);
    return;
  }

  try {
    dispatchCapiBeacon(buildBody(clickIds));
  } catch {
    // ignore
  }
}

/**
 * Fire Pixel + CAPI with the same event_id for Meta deduplication.
 * Never throws; never blocks the UI.
 */
export function trackPixelAndCapi(
  eventName: BrowserTrackableEvent,
  params: Record<string, unknown> = {},
  eventSourceUrl?: string,
  userData?: BrowserTrackUserData,
): string {
  const eventId = createEventId();
  const testCode = getBrowserTestEventCode();
  let visitorId: string | undefined;

  // Persist fbclid → _fbc and visitor external_id before Pixel + CAPI.
  try {
    ensureBrowserFbcCookie();
    visitorId =
      userData?.visitorId?.trim() || getOrCreateBrowserMetaVisitorId();
    if (visitorId) {
      setPixelUserData({ external_id: visitorId, country: "in" });
    }
  } catch {
    // Cookie write must never break tracking.
  }

  try {
    track(eventName, params, {
      eventID: eventId,
      ...(testCode ? { test_event_code: testCode } : {}),
    });
  } catch {
    // Pixel must never break the page.
  }

  forwardCapiEvent(
    eventName,
    eventId,
    params,
    eventSourceUrl,
    { ...(userData ?? {}), ...(visitorId ? { visitorId } : {}) },
    testCode,
  );

  return eventId;
}

export function trackPageView(eventSourceUrl?: string): void {
  const contentName = getMetaPageContentName(
    resolvePathnameForPageView(eventSourceUrl),
  );
  const params = contentName ? { content_name: contentName } : {};
  trackPixelAndCapi("PageView", params, eventSourceUrl);
}

export function trackInitiateCheckout(eventSourceUrl?: string): void {
  trackPixelAndCapi(
    "InitiateCheckout",
    {
      value: publicConfig.lifetimeAccessPriceUsd,
      currency: "USD",
      num_items: 1,
    },
    eventSourceUrl,
  );
}

/** Generic ViewContent — prefer store-track helpers for the digital product store. */
export function trackViewContent(
  params: Record<string, unknown> = {},
  eventSourceUrl?: string,
): void {
  trackPixelAndCapi("ViewContent", params, eventSourceUrl);
}

/** WhatsApp CTA click — Pixel + CAPI Contact with shared event_id (dedupe). */
export function trackWhatsAppContact(eventSourceUrl?: string): void {
  trackPixelAndCapi(
    "Contact",
    {
      value: publicConfig.lifetimeAccessPriceUsd,
      currency: "AED",
      content_name: "WhatsApp CTA",
      content_category: "whatsapp",
    },
    eventSourceUrl,
  );
}
