import "server-only";

import { serverEnv } from "@/lib/env.server";
import {
  metaAttributionFromMetadata,
  type MetaAttribution,
} from "@/lib/meta/attribution";
import { sendPurchaseEvent } from "@/lib/meta/capi";
import {
  buildStorePurchaseCustomData,
  buildStorePurchaseCustomer,
} from "@/lib/meta/store-purchase-meta";
import {
  fetchCashfreeOrder,
  fetchCashfreeOrderPayments,
  matchesCashfreeOrderAmountAndCurrency,
  sanitizeCashfreeCustomerPhone,
} from "@/lib/store/cashfree";
import { isValidStoreEmail, normalizeStoreEmail } from "@/lib/store/email";
import { isGrowscaleProductSlug } from "@/lib/store/products";
import {
  getMetaAttributionFromPurchase,
  getStorePurchaseByOrderId,
  markStorePurchasePaid,
  type StorePurchaseRow,
} from "@/lib/store/purchases";
import { sendStorePurchaseEmail } from "@/lib/store/send-purchase-email";

export type VerifyCashfreeOrderResult =
  | {
      ok: true;
      ignored?: string;
      purchase?: StorePurchaseRow;
      paymentId?: string;
      orderId?: string;
      redirectUrl?: string;
      email?: string | null;
      phone?: string | null;
      fullName?: string | null;
      attribution?: MetaAttribution;
    }
  | {
      ok: false;
      status: number;
      message: string;
      productSlug?: string | null;
    };

export async function verifyAndFulfillCashfreeOrder(input: {
  orderId: string;
  clientEmail?: string | null;
  liveAttribution?: MetaAttribution;
}): Promise<VerifyCashfreeOrderResult> {
  const orderId = input.orderId.trim();
  if (!orderId) {
    return { ok: false, status: 400, message: "Missing order_id." };
  }

  const [existing, order, payments] = await Promise.all([
    getStorePurchaseByOrderId(orderId),
    fetchCashfreeOrder(orderId),
    fetchCashfreeOrderPayments(orderId),
  ]);

  if (existing && !isGrowscaleProductSlug(existing.product_slug)) {
    return {
      ok: true,
      ignored: `Product "${existing.product_slug}" does not belong to Growscale store.`,
    };
  }

  const tagStore = order.order_tags?.store?.trim().toLowerCase();
  if (tagStore && tagStore !== "growscale") {
    return {
      ok: true,
      ignored: `Order belongs to another store: ${tagStore}`,
    };
  }

  const tagSlug = order.order_tags?.product_slug?.trim();
  if (tagSlug && !isGrowscaleProductSlug(tagSlug)) {
    return {
      ok: true,
      ignored: `Product "${tagSlug}" does not belong to Growscale store.`,
    };
  }

  if (!existing) {
    return {
      ok: false,
      status: 404,
      message: "Order was not registered in store purchases.",
    };
  }

  if (order.order_status !== "PAID") {
    return {
      ok: false,
      status: 400,
      message: `Payment is not completed yet (status: ${order.order_status}).`,
      productSlug: existing.product_slug,
    };
  }

  if (
    !matchesCashfreeOrderAmountAndCurrency({
      amountMajor: order.order_amount,
      currency: order.order_currency,
      expectedPaise: existing.amount_paise,
      expectedCurrency: existing.currency,
    })
  ) {
    return {
      ok: false,
      status: 400,
      message: "Paid order amount or currency does not match the registered order.",
      productSlug: existing.product_slug,
    };
  }

  const successfulPayment =
    payments.find((p) => p.payment_status === "SUCCESS") ?? payments[0];

  const paymentId = String(
    successfulPayment?.cf_payment_id ?? order.cf_order_id ?? orderId,
  );

  const cfEmailRaw = order.customer_details?.customer_email ?? null;
  const cfEmail = isValidStoreEmail(cfEmailRaw)
    ? normalizeStoreEmail(cfEmailRaw)
    : null;
  const clientEmailClean = isValidStoreEmail(input.clientEmail)
    ? normalizeStoreEmail(input.clientEmail)
    : null;
  const customerEmail = cfEmail ?? clientEmailClean ?? existing.customer_email;
  const customerPhone =
    sanitizeCashfreeCustomerPhone(order.customer_details?.customer_phone) ??
    existing.customer_phone;
  const customerName =
    order.customer_details?.customer_name?.trim() || existing.customer_name;

  const purchase = await markStorePurchasePaid({
    razorpayOrderId: orderId,
    razorpayPaymentId: paymentId,
    customerEmail,
    customerPhone,
    customerName,
  });

  if (!isGrowscaleProductSlug(purchase.product_slug)) {
    return {
      ok: true,
      ignored: `Product "${purchase.product_slug}" does not belong to Growscale store.`,
    };
  }

  const email = purchase.customer_email ?? customerEmail;
  const phone = purchase.customer_phone ?? customerPhone;
  const fullName = purchase.customer_name ?? customerName;

  const storedAttribution = metaAttributionFromMetadata(
    getMetaAttributionFromPurchase(purchase),
  );
  const visitorId =
    storedAttribution.visitorId ?? input.liveAttribution?.visitorId;
  const attribution: MetaAttribution = {
    fbp: input.liveAttribution?.fbp ?? storedAttribution.fbp,
    fbc: input.liveAttribution?.fbc ?? storedAttribution.fbc,
    clientIp: input.liveAttribution?.clientIp ?? storedAttribution.clientIp,
    userAgent: input.liveAttribution?.userAgent ?? storedAttribution.userAgent,
    ...(visitorId ? { visitorId } : {}),
  };

  const redirectUrl = `/store/success?token=${encodeURIComponent(purchase.download_token ?? "")}&payment_id=${encodeURIComponent(paymentId)}`;

  return {
    ok: true,
    purchase,
    paymentId,
    orderId,
    redirectUrl,
    email,
    phone,
    fullName,
    attribution,
  };
}

export async function dispatchCashfreePostPaymentEffects(input: {
  purchase: StorePurchaseRow;
  paymentId: string;
  orderId: string;
  email: string | null;
  phone: string | null;
  fullName: string | null;
  attribution: MetaAttribution;
}) {
  if (
    !isGrowscaleProductSlug(input.purchase.product_slug) ||
    input.purchase.product_slug === "sample-product"
  ) {
    return;
  }

  const origin =
    serverEnv.appUrl.replace(/\/+$/, "") || "http://localhost:3000";
  const eventSourceUrl = `${origin}/store/success`;

  const metaInput = {
    paymentId: input.paymentId,
    orderId: input.orderId,
    visitorId: input.attribution.visitorId,
    email: input.email,
    phone: input.phone,
    fullName: input.fullName,
    productSlug: input.purchase.product_slug,
    productTitle: input.purchase.product_title,
    value: input.purchase.amount_paise / 100,
    currency: input.purchase.currency,
    quantity: input.purchase.quantity,
  };

  await Promise.all([
    sendPurchaseEvent({
      // Use canonical orderId so webhook, verify, return, and /store/success always share one event_id.
      paymentId: input.orderId,
      email: input.email,
      customer: buildStorePurchaseCustomer(metaInput),
      attribution: input.attribution,
      eventSourceUrl,
      customData: buildStorePurchaseCustomData(metaInput),
    }),
    sendStorePurchaseEmail({
      toEmail: input.email,
      paymentId: input.paymentId,
      productSlug: input.purchase.product_slug,
      customerName: input.fullName,
      productTitle: input.purchase.product_title,
      value: metaInput.value,
      currency: input.purchase.currency,
    }),
  ]);
}
