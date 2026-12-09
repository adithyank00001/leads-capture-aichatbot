import { trackPixelAndCapi } from "@/lib/meta/browser-track";
import { setPixelUserData, trackCustom } from "@/lib/fbpixel";
import { normalizeStoreEmail } from "@/lib/store/email";

const STORE_PRODUCT_ID = "pan-india-leads-2026";
const STORE_PRODUCT_NAME =
  "110Cr+ All India Latest Leads (PAN INDIA DATABASE) 2026";

function storeContentPayload(input: {
  value: number;
  quantity?: number;
  contentName?: string;
  contentIds?: string[];
}) {
  const quantity = input.quantity ?? 1;
  const contentIds = input.contentIds ?? [STORE_PRODUCT_ID];
  const rawName = input.contentName ?? STORE_PRODUCT_NAME;
  const contentName = rawName.replace(/\s+/g, " ").trim();
  const itemPrice = quantity > 0 ? input.value / quantity : input.value;

  return {
    value: input.value,
    currency: "INR" as const,
    num_items: quantity,
    content_name: contentName,
    content_ids: contentIds,
    content_type: "product",
    content_category: "digital_leads_database",
    contents: contentIds.map((id) => ({
      id,
      quantity,
      item_price: itemPrice,
    })),
  };
}

/**
 * Product page viewed — Pixel + CAPI ViewContent (same event_id).
 * Fire once when the PAN India product page loads.
 */
export function trackStoreViewContent(input?: {
  value?: number;
  currency?: string;
  contentName?: string;
  contentIds?: string[];
}): void {
  const value = input?.value ?? 397;
  const currency = input?.currency ?? "INR";
  const payload = storeContentPayload({
    value,
    quantity: 1,
    contentName: input?.contentName,
    contentIds: input?.contentIds,
  });
  trackPixelAndCapi("ViewContent", {
    ...payload,
    currency,
  });
}

/**
 * InitiateCheckout — fire when buyer submits checkout details or clicks Buy.
 * Sends product + money + cookies/IP + email/phone (when available) via Pixel + CAPI.
 */
export function trackStoreInitiateCheckout(input: {
  value: number;
  currency?: string;
  quantity?: number;
  contentName?: string;
  contentIds?: string[];
  email?: string | null;
  phone?: string | null;
}): void {
  const email = input.email ? normalizeStoreEmail(input.email) : "";
  const phone = input.phone?.trim() || "";
  if (email || phone) {
    setPixelUserData({
      ...(email ? { em: email } : {}),
      ...(phone ? { ph: phone } : {}),
      country: "in",
    });
  }

  const payload = storeContentPayload({
    value: input.value,
    quantity: input.quantity,
    contentName: input.contentName,
    contentIds: input.contentIds,
  });

  const userData =
    email || phone
      ? {
          ...(email ? { email } : {}),
          ...(phone ? { phone } : {}),
        }
      : undefined;

  trackPixelAndCapi(
    "InitiateCheckout",
    {
      ...payload,
      currency: input.currency ?? "INR",
    },
    undefined,
    userData,
  );
}

/**
 * First-button click ("Download My Leads Now") — browser-only Pixel Custom Event.
 * Tracks modal-open clicks without affecting InitiateCheckout/Purchase EMQ or CAPI.
 */
export function trackStoreBuyButtonClick(input: {
  value: number;
  currency?: string;
  quantity?: number;
  contentName?: string;
  contentIds?: string[];
}): void {
  const payload = storeContentPayload({
    value: input.value,
    quantity: input.quantity,
    contentName: input.contentName,
    contentIds: input.contentIds,
  });

  trackCustom("BuyButtonClick", {
    ...payload,
    currency: input.currency ?? "INR",
  });
}

/**
 * Advanced Matching only (no new event) when email becomes known later.
 */
export function attachStoreCheckoutEmail(emailRaw: string): void {
  const email = normalizeStoreEmail(emailRaw);
  if (!email) return;
  setPixelUserData({ em: email });
}

/** Shop homepage “view product” intent (soft signal before product PageView). */
export function trackStoreHomeProductClick(): void {
  trackPixelAndCapi("ViewContent", {
    ...storeContentPayload({ value: 397, quantity: 1 }),
    currency: "INR",
    content_category: "shop_home_cta",
  });
}
