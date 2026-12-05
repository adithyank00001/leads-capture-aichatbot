import type { StoreProductConfig } from "@/lib/store/product-content";

/**
 * CRM Tracking Blueprint System.
 * Public page: /store/product/crm-blueprint
 */
export const crmBlueprint: StoreProductConfig = {
  slug: "crm-blueprint",
  contentId: "crm-blueprint",
  published: true,

  catalogSubtitle: "Excel CRM template to track calls, emails & deal stages",
  badge: undefined,
  topSelling: false,

  download: {
    relativePrivatePath: "store/downloads/CRM-TRACKING-BLUEPRINT-SYSTEM.pdf",
    fileName: "CRM-TRACKING-BLUEPRINT-SYSTEM.pdf",
    contentType: "application/pdf",
  },
  driveDownloadUrl: null,

  price: 497,
  compareAtPrice: 999,
  currency: "INR",
  currencySymbol: "₹",

  brandName: "Verified Seller",
  eyebrow: "Digital download · Instant access",
  title: "CRM Tracking Blueprint System",
  subtitleLead: "Stop losing warm leads in messy spreadsheets.",
  subtitle:
    "A ready-to-use Excel CRM template and pipeline system to track every call, email, follow-up date, and deal stage without paying monthly SaaS fees.",
  rating: 0,
  reviewCount: 0,
  socialProofTag: "",
  highlights: [
    "Track calls, emails, WhatsApp touchpoints, and follow-up dates in one sheet.",
    "Visual deal-stage pipeline from New Lead to Closed Won.",
    "Zero monthly SaaS subscriptions — works in Excel & Google Sheets.",
    "Instant digital download so your team can start organizing leads today.",
  ],

  images: [
    {
      src: "https://res.cloudinary.com/ntv0bhpy/image/upload/v1789745761/Creating_social_media_educationa__20260918210125.webp",
      alt: "CRM Tracking Blueprint System",
    },
  ],

  options: [],
  defaultSelections: {},

  trustItems: [
    {
      title: "One-time payment",
      description: "Pay ₹497 once · No monthly CRM bills",
    },
    {
      title: "Instant download",
      description: "Template & setup guide unlocked right after payment",
    },
    {
      title: "Secure checkout",
      description: "Encrypted payment via Cashfree",
    },
  ],

  description: [
    "Expensive CRM subscriptions lock basic pipeline tracking behind high per-seat monthly fees, while plain contact lists make it easy to forget who you called yesterday and who needs a follow-up today.",
    "The CRM Tracking Blueprint System gives founders, freelancers, and sales teams a clean, structured workflow to log outreach, prioritize hot prospects, and monitor closed revenue from a single spreadsheet.",
  ],
  aboutHeadline: "Your Complete Lead-to-Deal Tracking System",
  useCases: [
    {
      title: "📞 Daily Call & Follow-Up Log",
      description:
        "See exactly who needs a callback today so warm opportunities never slip through the cracks.",
    },
    {
      title: "📊 Clear Deal-Stage Pipeline",
      description:
        "Track every lead across Contacted, Qualified, Proposal Sent, Won, and Lost stages.",
    },
    {
      title: "👥 Built for Solo Closers & Teams",
      description:
        "Assign owners, log notes, and review conversion progress in seconds.",
    },
    {
      title: "💸 Replace Expensive Monthly CRMs",
      description:
        "Own your tracking system forever with one payment — compatible with Excel and Google Sheets.",
    },
  ],

  includedHeadline: "What's Included in the CRM Blueprint",
  includedNote:
    "Everything structured so you can import your leads and start tracking deals immediately.",
  included: [
    { label: "Master Lead & Pipeline Tracker Template (Excel / Sheets)" },
    { label: "Structured Deal Stages & Status Dropdowns" },
    { label: "Call, Email & WhatsApp Activity Log Columns" },
    { label: "Next Follow-Up Date & Priority Tracking" },
    { label: "Deal Value & Conversion Summary View" },
    { label: "Quick-Start Setup & Workflow Guide" },
  ],
  bonusIncluded: [],

  reviews: [],

  howItWorks: [
    "Secure Checkout: Complete your ₹497 one-time purchase securely via Cashfree on this page.",
    "Instant Delivery: Download your CRM Blueprint System immediately on the success screen and via email.",
    "Import & Track: Paste your leads, set your deal stages, and stay on top of every follow-up.",
  ],

  faqs: [
    {
      question: "What software do I need to use this CRM Blueprint?",
      answer:
        "It works smoothly in Microsoft Excel and Google Sheets — no paid CRM software or technical setup required.",
    },
    {
      question: "When will I get access after paying?",
      answer:
        "Instantly. Right after your payment completes, the download appears on your screen and a backup link is sent to your email.",
    },
    {
      question: "Is there any recurring fee?",
      answer:
        "No. It is a one-time ₹497 payment for lifetime access.",
    },
  ],

  buyButtonLabel: "Get CRM Blueprint Now",
  secondaryButtonLabel: "Add to cart",
  buyUrl: "#buy",
  footerNote:
    "Pay securely with Cashfree · Instant digital delivery after payment",

  finalCta: {
    headline: "Never Lose Track of a Hot Lead Again.",
    body: "Get the CRM Tracking Blueprint System once for ₹497.",
  },
};
