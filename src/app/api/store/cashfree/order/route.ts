import { randomBytes } from "crypto";
import { NextResponse } from "next/server";

import {
  getMetaAttributionFromRequest,
  metaAttributionToMetadata,
} from "@/lib/meta/attribution";
import { isValidFbc, isValidFbp, resolveFbc } from "@/lib/meta/fbc";
import { isValidMetaVisitorId } from "@/lib/meta/visitor-id";
import {
  CASHFREE_FALLBACK_PHONE,
  createCashfreeOrder,
  getCashfreeCredentials,
  getCashfreeEnvironment,
  resolveCashfreeRequestOrigin,
} from "@/lib/store/cashfree";
import { isValidStoreEmail, normalizeStoreEmail } from "@/lib/store/email";
import type { StoreProductConfig } from "@/lib/store/product-content";
import { getStoreProductBySlug, storeProduct } from "@/lib/store/products";
import { createStorePurchase } from "@/lib/store/purchases";

type OrderBody = {
  slug?: string;
  quantity?: number;
  selections?: Record<string, string>;
  email?: string;
  phone?: string;
  name?: string;
  eventSourceUrl?: string;
  fbp?: string;
  fbc?: string;
  visitorId?: string;
};

function computeUnitPrice(
  product: StoreProductConfig,
  selections: Record<string, string>,
) {
  let total = product.price;
  for (const option of product.options) {
    const selected =
      selections[option.id] ?? product.defaultSelections[option.id];
    const match = option.values.find((value) => value.value === selected);
    if (match?.priceAdjust) {
      total += match.priceAdjust;
    }
  }
  return total;
}

function normalizeCustomerPhone(raw: unknown): string {
  if (typeof raw !== "string") return CASHFREE_FALLBACK_PHONE;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return CASHFREE_FALLBACK_PHONE;
}

export async function GET() {
  try {
    const { environment } = getCashfreeCredentials();
    return NextResponse.json({ ok: true, environment });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Cashfree is not configured yet.",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as OrderBody;
    const requestedSlug =
      typeof body.slug === "string" ? body.slug.trim() : "";
    const product = requestedSlug
      ? getStoreProductBySlug(requestedSlug)
      : storeProduct;
    if (!product) {
      return NextResponse.json(
        { ok: false, error: { message: "Unknown product." } },
        { status: 400 },
      );
    }

    const emailRaw =
      typeof body.email === "string" ? normalizeStoreEmail(body.email) : "";
    const email = isValidStoreEmail(emailRaw) ? emailRaw : null;
    const customerPhone = normalizeCustomerPhone(body.phone);
    const customerName =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim().slice(0, 100)
        : undefined;

    const quantity = Math.min(20, Math.max(1, Number(body.quantity) || 1));
    const selections = {
      ...product.defaultSelections,
      ...(body.selections ?? {}),
    };

    const unitPrice = computeUnitPrice(product, selections);
    const amountMajor = Number((unitPrice * quantity).toFixed(2));
    const currency = product.currency.toUpperCase();
    const amountPaise = Math.round(amountMajor * 100);

    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json(
        { ok: false, error: { message: "Invalid amount." } },
        { status: 400 },
      );
    }

    const eventSourceUrl =
      typeof body.eventSourceUrl === "string" && body.eventSourceUrl.trim()
        ? body.eventSourceUrl.trim()
        : undefined;

    const attributionFromRequest = getMetaAttributionFromRequest(request, {
      eventSourceUrl,
    });
    const clientFbp =
      typeof body.fbp === "string" && isValidFbp(body.fbp.trim())
        ? body.fbp.trim()
        : undefined;
    const clientFbc =
      typeof body.fbc === "string" && isValidFbc(body.fbc.trim())
        ? body.fbc.trim()
        : undefined;
    const clientVisitorId =
      typeof body.visitorId === "string" &&
      isValidMetaVisitorId(body.visitorId.trim())
        ? body.visitorId.trim()
        : undefined;
    const attribution = {
      fbp: clientFbp ?? attributionFromRequest.fbp,
      fbc: resolveFbc({
        cookieFbc: clientFbc ?? attributionFromRequest.fbc,
        urls: [eventSourceUrl],
      }),
      clientIp: attributionFromRequest.clientIp,
      userAgent: attributionFromRequest.userAgent,
      ...(clientVisitorId ?? attributionFromRequest.visitorId
        ? { visitorId: clientVisitorId ?? attributionFromRequest.visitorId }
        : {}),
    };
    const metaNotes = metaAttributionToMetadata(attribution);

    const suffix = randomBytes(3).toString("hex");
    const orderId = `cf_store_${Date.now()}_${suffix}`;
    const customerId = `cust_${Date.now()}_${suffix}`;
    const cleanTitle = product.title.replace(/\s+/g, " ").trim();
    const origin = resolveCashfreeRequestOrigin(request);
    const activeEnv = getCashfreeEnvironment();
    const isHttpsOrigin = origin.startsWith("https://");
    const orderMeta =
      isHttpsOrigin || activeEnv === "sandbox"
        ? {
            return_url: `${origin}/api/store/cashfree/return?order_id={order_id}`,
            ...(isHttpsOrigin
              ? { notify_url: `${origin}/api/store/cashfree/webhook` }
              : {}),
          }
        : undefined;

    const [{ order, environment }] = await Promise.all([
      createCashfreeOrder({
        orderId,
        orderAmount: amountMajor,
        orderCurrency: currency,
        customerDetails: {
          customer_id: customerId,
          customer_phone: customerPhone,
          ...(email ? { customer_email: email } : {}),
          ...(customerName ? { customer_name: customerName } : {}),
        },
        ...(orderMeta ? { orderMeta } : {}),
        orderTags: {
          store: "growscale",
          product_slug: product.slug.slice(0, 100),
          product_title: cleanTitle.slice(0, 100),
          quantity: String(quantity),
        },
      }),
      createStorePurchase({
        productSlug: product.slug,
        productTitle: cleanTitle,
        amountPaise,
        currency,
        quantity,
        selections,
        razorpayOrderId: orderId,
        customerEmail: email,
        customerPhone:
          customerPhone === CASHFREE_FALLBACK_PHONE ? null : customerPhone,
        customerName: customerName ?? null,
        gateway: "cashfree",
        metaAttribution: metaNotes,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      orderId: order.order_id,
      paymentSessionId: order.payment_session_id,
      environment,
      amount: amountMajor,
      currency,
      productName: product.brandName,
    });
  } catch (error) {
    console.error("[store/cashfree/order]", error);
    return NextResponse.json(
      {
        ok: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to create Cashfree order.",
        },
      },
      { status: 500 },
    );
  }
}
