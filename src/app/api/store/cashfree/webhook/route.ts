import { after, NextResponse } from "next/server";

import { metaAttributionFromMetadata } from "@/lib/meta/attribution";
import {
  matchesCashfreeOrderAmountAndCurrency,
  sanitizeCashfreeCustomerPhone,
  verifyCashfreeWebhookSignature,
} from "@/lib/store/cashfree";
import { dispatchCashfreePostPaymentEffects } from "@/lib/store/cashfree-verify";
import { isValidStoreEmail, normalizeStoreEmail } from "@/lib/store/email";
import { isGrowscaleProductSlug } from "@/lib/store/products";
import {
  getMetaAttributionFromPurchase,
  getStorePurchaseByOrderId,
  markStorePurchasePaid,
} from "@/lib/store/purchases";

type CashfreeWebhookPayload = {
  type?: string;
  event_time?: string;
  data?: {
    order?: {
      order_id?: string;
      order_amount?: number;
      order_currency?: string;
      order_tags?: Record<string, string> | null;
    };
    payment?: {
      cf_payment_id?: string | number;
      order_id?: string;
      payment_status?: string;
      payment_amount?: number;
      payment_currency?: string;
    };
    customer_details?: {
      customer_id?: string;
      customer_name?: string | null;
      customer_email?: string | null;
      customer_phone?: string | null;
    };
  };
};

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-webhook-signature") ?? "";
    const timestamp = request.headers.get("x-webhook-timestamp") ?? "";

    const valid = verifyCashfreeWebhookSignature({
      rawBody,
      signature,
      timestamp,
    });

    if (!valid) {
      return NextResponse.json(
        { ok: false, error: { message: "Invalid webhook signature." } },
        { status: 400 },
      );
    }

    const body = JSON.parse(rawBody) as CashfreeWebhookPayload;
    const eventType = body.type;
    const order = body.data?.order;
    const payment = body.data?.payment;
    const customer = body.data?.customer_details;

    const orderId = order?.order_id?.trim() ?? payment?.order_id?.trim() ?? "";
    const cfPaymentId =
      payment?.cf_payment_id != null ? String(payment.cf_payment_id).trim() : "";

    if (
      eventType === "PAYMENT_SUCCESS_WEBHOOK" &&
      payment?.payment_status === "SUCCESS" &&
      orderId &&
      cfPaymentId
    ) {
      const orderStore = order?.order_tags?.store?.trim()?.toLowerCase();
      if (orderStore && orderStore !== "growscale") {
        return NextResponse.json({
          ok: true,
          ignored: `Order belongs to another store: ${orderStore}`,
        });
      }

      const tagSlug = order?.order_tags?.product_slug?.trim();
      if (tagSlug && !isGrowscaleProductSlug(tagSlug)) {
        return NextResponse.json({
          ok: true,
          ignored: `Product "${tagSlug}" does not belong to Growscale store.`,
        });
      }

      const existing = await getStorePurchaseByOrderId(orderId);
      if (!existing || !isGrowscaleProductSlug(existing.product_slug)) {
        return NextResponse.json({
          ok: true,
          ignored: "Order does not belong to Growscale store.",
        });
      }

      const webhookAmount = order?.order_amount ?? payment?.payment_amount;
      const webhookCurrency = order?.order_currency ?? payment?.payment_currency;
      if (
        !matchesCashfreeOrderAmountAndCurrency({
          amountMajor: webhookAmount,
          currency: webhookCurrency,
          expectedPaise: existing.amount_paise,
          expectedCurrency: existing.currency,
        })
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              message: "Webhook amount or currency mismatch.",
            },
          },
          { status: 400 },
        );
      }

      const emailRaw = customer?.customer_email ?? null;
      const customerEmail = isValidStoreEmail(emailRaw)
        ? normalizeStoreEmail(emailRaw)
        : existing.customer_email;
      const customerPhone =
        sanitizeCashfreeCustomerPhone(customer?.customer_phone) ??
        existing.customer_phone;
      const customerName =
        customer?.customer_name?.trim() || existing.customer_name;

      const purchase = await markStorePurchasePaid({
        razorpayOrderId: orderId,
        razorpayPaymentId: cfPaymentId,
        customerEmail,
        customerPhone,
        customerName,
      });

      const email = purchase.customer_email ?? customerEmail;
      const phone = purchase.customer_phone ?? customerPhone;
      const fullName = purchase.customer_name ?? customerName;
      const attribution = metaAttributionFromMetadata(
        getMetaAttributionFromPurchase(purchase),
      );

      after(async () => {
        await dispatchCashfreePostPaymentEffects({
          purchase,
          paymentId: cfPaymentId,
          orderId: purchase.razorpay_order_id,
          email,
          phone,
          fullName,
          attribution,
        });
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[store/cashfree/webhook]", error);
    return NextResponse.json(
      {
        ok: false,
        error: {
          message:
            error instanceof Error ? error.message : "Webhook handling failed.",
        },
      },
      { status: 500 },
    );
  }
}
