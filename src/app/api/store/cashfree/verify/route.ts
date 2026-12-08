import { after, NextResponse } from "next/server";

import { serverEnv } from "@/lib/env.server";
import { getMetaAttributionFromRequest } from "@/lib/meta/attribution";
import { isValidFbc, isValidFbp } from "@/lib/meta/fbc";
import {
  dispatchCashfreePostPaymentEffects,
  verifyAndFulfillCashfreeOrder,
} from "@/lib/store/cashfree-verify";

type VerifyBody = {
  orderId?: string;
  customer_email?: string | null;
  fbp?: string;
  fbc?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VerifyBody;
    const orderId = body.orderId?.trim() ?? "";
    if (!orderId) {
      return NextResponse.json(
        { ok: false, error: { message: "Missing orderId." } },
        { status: 400 },
      );
    }

    const origin =
      serverEnv.appUrl.replace(/\/+$/, "") || "http://localhost:3000";
    const liveFromReq = getMetaAttributionFromRequest(request, {
      eventSourceUrl: `${origin}/store/success`,
    });
    const clientFbp =
      typeof body.fbp === "string" && isValidFbp(body.fbp.trim())
        ? body.fbp.trim()
        : undefined;
    const clientFbc =
      typeof body.fbc === "string" && isValidFbc(body.fbc.trim())
        ? body.fbc.trim()
        : undefined;

    const result = await verifyAndFulfillCashfreeOrder({
      orderId,
      clientEmail: body.customer_email,
      liveAttribution: {
        fbp: clientFbp ?? liveFromReq.fbp,
        fbc: clientFbc ?? liveFromReq.fbc,
        clientIp: liveFromReq.clientIp,
        userAgent: liveFromReq.userAgent,
        ...(liveFromReq.visitorId ? { visitorId: liveFromReq.visitorId } : {}),
      },
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: { message: result.message } },
        { status: result.status },
      );
    }

    if (result.ignored) {
      return NextResponse.json({ ok: true, ignored: result.ignored });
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

    return NextResponse.json({
      ok: true,
      downloadToken: result.purchase?.download_token ?? null,
      paymentId: result.paymentId,
      orderId: result.orderId,
      redirectUrl: result.redirectUrl,
    });
  } catch (error) {
    console.error("[store/cashfree/verify]", error);
    return NextResponse.json(
      {
        ok: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Payment verification failed.",
        },
      },
      { status: 500 },
    );
  }
}
