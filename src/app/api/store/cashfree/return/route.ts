import { after, NextResponse } from "next/server";

import { getMetaAttributionFromRequest } from "@/lib/meta/attribution";
import { resolveCashfreeRequestOrigin } from "@/lib/store/cashfree";
import {
  dispatchCashfreePostPaymentEffects,
  verifyAndFulfillCashfreeOrder,
} from "@/lib/store/cashfree-verify";
import { getStoreProductBySlug, getStoreProductPath } from "@/lib/store/products";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = resolveCashfreeRequestOrigin(request);
  const orderId = url.searchParams.get("order_id")?.trim() ?? "";

  if (!orderId) {
    return NextResponse.redirect(new URL("/store/success", origin));
  }

  try {
    const liveAttribution = getMetaAttributionFromRequest(request, {
      eventSourceUrl: `${origin}/store/success`,
    });

    const result = await verifyAndFulfillCashfreeOrder({
      orderId,
      liveAttribution,
    });

    if (!result.ok) {
      const product = result.productSlug
        ? getStoreProductBySlug(result.productSlug)
        : null;
      const fallbackPath = product ? getStoreProductPath(product) : "/";
      const failUrl = new URL(fallbackPath, origin);
      failUrl.searchParams.set("payment_status", "incomplete");
      return NextResponse.redirect(failUrl);
    }

    if (
      result.purchase &&
      result.paymentId &&
      result.orderId &&
      result.attribution
    ) {
      const { purchase, paymentId, orderId: cfOrderId, email, phone, fullName, attribution } =
        result;
      after(async () => {
        await dispatchCashfreePostPaymentEffects({
          purchase,
          paymentId,
          orderId: cfOrderId,
          email: email ?? null,
          phone: phone ?? null,
          fullName: fullName ?? null,
          attribution,
        });
      });
    }

    const successPath = result.redirectUrl ?? "/store/success";
    return NextResponse.redirect(new URL(successPath, origin));
  } catch (error) {
    console.error("[store/cashfree/return]", error);
    return NextResponse.redirect(new URL("/store/success", origin));
  }
}
