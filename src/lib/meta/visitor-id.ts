/** First-party anonymous visitor ID for Meta external_id stitching across PageView → ViewContent → InitiateCheckout → Purchase. */

export const META_VISITOR_COOKIE = "_gs_vid";
const VISITOR_STORAGE_KEY = "gs_meta_vid_v1";
const VISITOR_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
const VISITOR_ID_PATTERN = /^[a-z0-9_-]{8,128}$/i;

export function isValidMetaVisitorId(
  value: string | null | undefined,
): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return VISITOR_ID_PATTERN.test(trimmed);
}

function generateVisitorId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `gs_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `gs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    if (trimmed.slice(0, eq).trim() !== name) continue;
    const raw = trimmed.slice(eq + 1).trim();
    return raw || undefined;
  }
  return undefined;
}

export function getOrCreateBrowserMetaVisitorId(): string | undefined {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return undefined;
  }

  let vid: string | undefined;

  const fromCookie = readCookie(META_VISITOR_COOKIE);
  if (isValidMetaVisitorId(fromCookie)) {
    vid = fromCookie;
  }

  if (!vid) {
    try {
      const fromStorage = window.localStorage.getItem(VISITOR_STORAGE_KEY);
      if (isValidMetaVisitorId(fromStorage)) {
        vid = fromStorage;
      }
    } catch {
      // ignore storage restrictions
    }
  }

  if (!vid) {
    vid = generateVisitorId();
  }

  try {
    window.localStorage.setItem(VISITOR_STORAGE_KEY, vid);
  } catch {
    // ignore
  }

  if (fromCookie !== vid) {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${META_VISITOR_COOKIE}=${vid}; Path=/; Max-Age=${VISITOR_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  }

  return vid;
}
