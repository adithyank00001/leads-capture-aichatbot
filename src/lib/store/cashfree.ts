import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

import { serverEnv } from "@/lib/env.server";

export type CashfreeEnvironment = "sandbox" | "production";

export const CASHFREE_API_VERSION = "2025-01-01";
export const CASHFREE_FALLBACK_PHONE = "9999999999";

export type CashfreeOrderEntity = {
  cf_order_id?: string | number;
  order_id: string;
  order_amount: number;
  order_currency: string;
  order_status: string;
  payment_session_id?: string;
  customer_details?: {
    customer_id?: string;
    customer_name?: string | null;
    customer_email?: string | null;
    customer_phone?: string | null;
  };
  order_tags?: Record<string, string> | null;
};

export type CashfreePaymentEntity = {
  cf_payment_id?: string | number;
  order_id?: string;
  payment_status?: string;
  payment_amount?: number;
  payment_currency?: string;
  payment_message?: string;
  payment_time?: string;
  payment_group?: string;
};

export function getCashfreeEnvironment(): CashfreeEnvironment {
  return serverEnv.cashfreeEnvironment;
}

export function getCashfreeBaseUrl(env = getCashfreeEnvironment()): string {
  return env === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

export function getCashfreeCredentials() {
  const appId = serverEnv.cashfreeAppId;
  const secretKey = serverEnv.cashfreeSecretKey;

  if (!appId || !secretKey) {
    throw new Error(
      "Cashfree is not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY to .env.local.",
    );
  }

  return {
    appId,
    secretKey,
    environment: getCashfreeEnvironment(),
  };
}

function buildCashfreeHeaders() {
  const { appId, secretKey, environment } = getCashfreeCredentials();
  return {
    baseUrl: getCashfreeBaseUrl(environment),
    environment,
    headers: {
      "x-client-id": appId,
      "x-client-secret": secretKey,
      "x-api-version": CASHFREE_API_VERSION,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };
}

async function parseCashfreeResponse<T>(res: Response, context: string): Promise<T> {
  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const errObj =
      parsed && typeof parsed === "object"
        ? (parsed as { message?: string; code?: string })
        : null;
    const message =
      errObj?.message || `Cashfree ${context} failed (HTTP ${res.status}).`;
    throw new Error(message);
  }

  if (!parsed) {
    throw new Error(`Empty response from Cashfree during ${context}.`);
  }

  return parsed as T;
}

export type CreateCashfreeOrderInput = {
  orderId: string;
  orderAmount: number;
  orderCurrency: string;
  customerDetails: {
    customer_id: string;
    customer_phone: string;
    customer_email?: string;
    customer_name?: string;
  };
  orderMeta?: {
    return_url?: string;
    notify_url?: string;
  };
  orderNote?: string;
  orderTags?: Record<string, string>;
};

export async function createCashfreeOrder(input: CreateCashfreeOrderInput) {
  const { baseUrl, environment, headers } = buildCashfreeHeaders();

  const res = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      order_id: input.orderId,
      order_amount: input.orderAmount,
      order_currency: input.orderCurrency,
      customer_details: input.customerDetails,
      ...(input.orderMeta ? { order_meta: input.orderMeta } : {}),
      ...(input.orderNote ? { order_note: input.orderNote } : {}),
      ...(input.orderTags ? { order_tags: input.orderTags } : {}),
    }),
    cache: "no-store",
  });

  const order = await parseCashfreeResponse<CashfreeOrderEntity>(
    res,
    "order creation",
  );

  if (!order.payment_session_id) {
    throw new Error("Cashfree did not return a payment_session_id.");
  }

  return { order, environment };
}

export async function fetchCashfreeOrder(orderId: string) {
  const { baseUrl, headers } = buildCashfreeHeaders();
  const res = await fetch(
    `${baseUrl}/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );
  return parseCashfreeResponse<CashfreeOrderEntity>(res, "order fetch");
}

export async function fetchCashfreeOrderPayments(orderId: string) {
  const { baseUrl, headers } = buildCashfreeHeaders();
  const res = await fetch(
    `${baseUrl}/orders/${encodeURIComponent(orderId)}/payments`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );
  const data = await parseCashfreeResponse<CashfreePaymentEntity[]>(
    res,
    "payments fetch",
  );
  return Array.isArray(data) ? data : [];
}

/**
 * Cashfree PG webhook signature:
 * base64(hmac_sha256(secretKey, x-webhook-timestamp + rawBody))
 */
export function verifyCashfreeWebhookSignature(input: {
  rawBody: string;
  signature: string;
  timestamp: string;
}): boolean {
  const secret =
    serverEnv.cashfreeWebhookSecret ?? serverEnv.cashfreeSecretKey ?? "";
  if (!secret || !input.signature || !input.timestamp) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${input.timestamp}${input.rawBody}`, "utf8")
    .digest("base64");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const actualBuffer = Buffer.from(input.signature.trim(), "utf8");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}

/** Verify Cashfree's major-unit amount & currency match the stored purchase row. */
export function matchesCashfreeOrderAmountAndCurrency(input: {
  amountMajor: number | null | undefined;
  currency: string | null | undefined;
  expectedPaise: number;
  expectedCurrency: string;
}): boolean {
  if (typeof input.amountMajor !== "number" || !Number.isFinite(input.amountMajor)) {
    return false;
  }
  const actualPaise = Math.round(input.amountMajor * 100);
  const actualCurrency = (input.currency ?? "").trim().toUpperCase();
  const expectedCurrency = input.expectedCurrency.trim().toUpperCase();
  return actualPaise === input.expectedPaise && actualCurrency === expectedCurrency;
}

/** Omit the synthetic fallback phone when storing or sending Meta CAPI customer info. */
export function sanitizeCashfreeCustomerPhone(
  phone: string | null | undefined,
): string | null {
  const clean = phone?.trim();
  if (!clean) return null;
  const digits = clean.replace(/\D/g, "");
  if (digits === CASHFREE_FALLBACK_PHONE || digits === `91${CASHFREE_FALLBACK_PHONE}`) {
    return null;
  }
  return clean;
}

/** Resolve public origin, honoring reverse-proxy headers (ngrok, Vercel). */
export function resolveCashfreeRequestOrigin(request: Request): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (forwardedHost) {
    const proto = forwardedProto === "http" ? "http" : "https";
    return `${proto}://${forwardedHost}`;
  }

  try {
    const reqUrl = new URL(request.url);
    const hostHeader = request.headers.get("host")?.trim();
    if (hostHeader && hostHeader !== reqUrl.host) {
      const proto = reqUrl.protocol === "https:" ? "https" : "http";
      return `${proto}://${hostHeader}`;
    }
    if (reqUrl.protocol === "http:" || reqUrl.protocol === "https:") {
      return reqUrl.origin;
    }
  } catch {
    // ignore
  }

  return serverEnv.appUrl.replace(/\/+$/, "") || "http://localhost:3000";
}
