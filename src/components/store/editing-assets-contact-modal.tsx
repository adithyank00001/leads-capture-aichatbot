"use client";

import { useEffect, useRef, useState } from "react";
import { Lock, Mail, Phone, X } from "lucide-react";

import { CashfreeLogo } from "@/components/store/cashfree-logo";
import { StoreBuyCtaButton } from "@/components/store/store-buy-cta-button";
import { formatMoney } from "@/lib/store/product-format";

const CONTACT_STORAGE_KEY = "store-customer-contact-v1";

export type StoreCustomerContact = {
  email: string;
  phone: string;
};

function readSavedContact(): StoreCustomerContact | null {
  try {
    const raw = window.localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoreCustomerContact>;
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    const phone = typeof parsed.phone === "string" ? parsed.phone.trim() : "";
    if (!email && !phone) return null;
    return { email, phone };
  } catch {
    return null;
  }
}

function saveContact(contact: StoreCustomerContact) {
  try {
    window.localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact));
  } catch {
    // ignore private mode / quota errors
  }
}

function isValidEmailInput(value: string): boolean {
  const clean = value.trim();
  if (clean.length < 5 || clean.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

function normalizePhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  // Strip Indian country code if user/autofill entered +91XXXXXXXXXX or 91XXXXXXXXXX
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

function isValidPhoneInput(value: string): boolean {
  const digits = normalizePhoneDigits(value);
  return digits.length >= 10 && digits.length <= 15;
}

type StoreContactModalProps = {
  open: boolean;
  amount: number;
  currencySymbol: string;
  busy: boolean;
  externalError: string | null;
  onClose: () => void;
  onSubmit: (contact: StoreCustomerContact) => void;
};

export function EditingAssetsContactModal(props: StoreContactModalProps) {
  if (!props.open) return null;
  return <EditingAssetsContactModalContent {...props} />;
}

function EditingAssetsContactModalContent({
  amount,
  currencySymbol,
  busy,
  externalError,
  onClose,
  onSubmit,
}: StoreContactModalProps) {
  const [email, setEmail] = useState(() => readSavedContact()?.email ?? "");
  const [phone, setPhone] = useState(() => readSavedContact()?.phone ?? "");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const saved = readSavedContact();
    const rafId = window.requestAnimationFrame(() => {
      if (!saved?.phone) {
        phoneInputRef.current?.focus();
      } else if (!saved?.email) {
        emailInputRef.current?.focus();
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    const cleanPhone = normalizePhoneDigits(phone);
    const cleanEmail = email.trim().toLowerCase();

    if (!isValidPhoneInput(cleanPhone)) {
      setFieldError("Please enter a valid 10-digit mobile number.");
      phoneInputRef.current?.focus();
      return;
    }

    if (!isValidEmailInput(cleanEmail)) {
      setFieldError("Please enter a valid email address for PDF delivery.");
      emailInputRef.current?.focus();
      return;
    }

    setFieldError(null);
    const contact = { email: cleanEmail, phone: cleanPhone };
    saveContact(contact);
    onSubmit(contact);
  }

  const displayError = fieldError ?? externalError;
  const formattedTotal = formatMoney(amount, currencySymbol);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-contact-modal-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
              Final Step · Instant Digital Delivery
            </p>
            <h2
              id="store-contact-modal-title"
              className="mt-0.5 text-lg font-bold text-slate-900 leading-snug"
            >
              Where should we send your files?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close checkout details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form
          onSubmit={handleFormSubmit}
          autoComplete="on"
          className="mt-4 space-y-3.5"
          noValidate
        >
          <div>
            <label
              htmlFor="store-checkout-phone"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Phone Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                ref={phoneInputRef}
                id="store-checkout-phone"
                name="tel"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                enterKeyHint="next"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => {
                  const nextPhone = e.target.value;
                  setPhone(nextPhone);
                  saveContact({ email: email.trim(), phone: nextPhone.trim() });
                  if (fieldError) setFieldError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !email.trim()) {
                    e.preventDefault();
                    emailInputRef.current?.focus();
                  }
                }}
                disabled={busy}
                required
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="store-checkout-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email ID <span className="font-normal text-slate-500">(PDF sent here)</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                ref={emailInputRef}
                id="store-checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                enterKeyHint="done"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  const nextEmail = e.target.value;
                  setEmail(nextEmail);
                  saveContact({ email: nextEmail.trim(), phone: phone.trim() });
                  if (fieldError) setFieldError(null);
                }}
                disabled={busy}
                required
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-slate-50"
              />
            </div>
          </div>

          {displayError ? (
            <p className="text-xs font-medium text-red-600" role="alert">
              {displayError}
            </p>
          ) : null}

          <div className="pt-1">
            <StoreBuyCtaButton
              type="submit"
              disabled={busy}
              busy={busy}
              pulse={!busy}
            >
              {busy
                ? "Opening Cashfree…"
                : `Get The Bundle Instantly ${formattedTotal}`}
            </StoreBuyCtaButton>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-500">
            <Lock className="size-3 shrink-0 text-emerald-600" />
            <span>Secured by</span>
            <CashfreeLogo className="store-cashfree-logo-sm" />
          </div>
        </form>
      </div>
    </div>
  );
}
