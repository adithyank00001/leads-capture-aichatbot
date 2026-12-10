"use client";

import { useEffect, useState } from "react";

import { cloudinaryDeliveryUrl } from "@/lib/store/cloudinary";

/**
 * Defers review avatar fetching until after initial window load + idle
 * so hero and critical page rendering stay completely unaffected.
 */
export function EditingAssetsReviewAvatar({ src }: { src: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const win = window as Window & {
      requestIdleCallback?: (
        callback: IdleRequestCallback,
        options?: IdleRequestOptions,
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    const scheduleReveal = () => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) setReady(true);
          },
          { timeout: 1200 },
        );
      } else {
        timeoutId = window.setTimeout(() => {
          if (!cancelled) setReady(true);
        }, 200);
      }
    };

    if (document.readyState === "complete") {
      scheduleReveal();
    } else {
      window.addEventListener("load", scheduleReveal, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleReveal);
      if (idleId != null) win.cancelIdleCallback?.(idleId);
      if (timeoutId != null) window.clearTimeout(timeoutId);
    };
  }, []);

  if (!ready) {
    return (
      <span
        aria-hidden="true"
        className="block size-[44px] rounded-full bg-slate-200"
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cloudinaryDeliveryUrl(src, {
        width: 88,
        height: 88,
        quality: "eco",
      })}
      alt=""
      width={44}
      height={44}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
    />
  );
}
