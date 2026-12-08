import type { StoreProductConfig } from "@/lib/store/product-content";

/**
 * WhatsApp Outreach Scripts Pack.
 * Public page: /store/product/whatsapp-scripts
 */
export const whatsappScripts: StoreProductConfig = {
  slug: "whatsapp-scripts",
  contentId: "whatsapp-scripts",
  published: true,

  catalogSubtitle:
    "Ready-to-send scripts for B2B client communication & follow-ups",
  badge: undefined,
  topSelling: false,

  download: {
    relativePrivatePath: "store/downloads/WHATSAPP-OUTREACH-SCRIPTS-PACK.pdf",
    fileName: "WHATSAPP-OUTREACH-SCRIPTS-PACK.pdf",
    contentType: "application/pdf",
  },
  driveDownloadUrl: null,

  price: 1, // Temporary ₹1 live test price (original: 149)
  compareAtPrice: 799,
  currency: "INR",
  currencySymbol: "₹",

  brandName: "Verified Seller",
  eyebrow: "Digital download · Instant access",
  title: "WhatsApp Outreach Scripts Pack",
  subtitleLead: "Stop staring at a blank chat.",
  subtitle:
    "Ready-to-send WhatsApp scripts for B2B introductions, client follow-ups, objection handling, and deal-closing conversations.",
  rating: 0,
  reviewCount: 0,
  socialProofTag: "",
  highlights: [
    "Copy-and-paste WhatsApp openers designed for high reply rates.",
    "Structured multi-day follow-up sequences that never feel spammy.",
    "Tested objection-handling replies for price, timing, and trust.",
    "Instant digital download — start sending messages in minutes.",
  ],

  images: [
    {
      src: "https://res.cloudinary.com/ntv0bhpy/image/upload/v1789745760/Creating_WhatsApp_outreach_scrip__20260918210129.webp",
      alt: "WhatsApp Outreach Scripts Pack",
    },
  ],

  options: [],
  defaultSelections: {},

  trustItems: [
    {
      title: "One-time payment",
      description: "Pay ₹149 once · No recurring subscription",
    },
    {
      title: "Instant download",
      description: "Access your scripts pack right after payment",
    },
    {
      title: "Secure checkout",
      description: "Encrypted payment via Cashfree",
    },
  ],

  description: [
    "Most B2B outreach messages get ignored or blocked because they sound robotic, pushy, or way too long. Writing fresh openers and follow-ups from scratch for every prospect wastes hours every week.",
    "The WhatsApp Outreach Scripts Pack gives you proven, conversational message frameworks built for real business conversations — simply swap in your offer details, copy, and send.",
  ],
  aboutHeadline: "Turn Business Inquiries into Qualified Calls",
  useCases: [
    {
      title: "💬 First-Touch Introduction Openers",
      description:
        "Short, natural opening messages that earn a reply in professional B2B conversations.",
    },
    {
      title: "🔁 Automated & Manual Follow-Ups",
      description:
        "Day-2, Day-5, and Day-10 nudge templates to revive silent prospects politely.",
    },
    {
      title: "🛡️ Objection-Handling Replies",
      description:
        "Ready responses for 'Send details', 'Too expensive', and 'Contact me next month'.",
    },
    {
      title: "📅 Meeting & Call Booking",
      description:
        "Smooth transition scripts to move interested prospects from chat onto a discovery call.",
    },
  ],

  includedHeadline: "What's Included in the Scripts Pack",
  includedNote:
    "Organized by outreach stage so your sales team or founders can pick the exact script in seconds.",
  included: [
    { label: "B2B Business Introduction Scripts (SMEs & Local Businesses)" },
    { label: "Follow-Up Sequences (No-Reply Revival Templates)" },
    { label: "Price & Budget Objection Handling Scripts" },
    { label: "Call Booking & Demo Confirmation Templates" },
    { label: "Client Follow-Up & Re-Engagement Templates" },
    { label: "Best-Practice Sending & Formatting Checklist" },
  ],
  bonusIncluded: [],

  reviews: [],

  howItWorks: [
    "Secure Checkout: Complete your ₹149 one-time payment securely via Cashfree on this page.",
    "Instant Delivery: Download your pack immediately on the confirmation screen and via email.",
    "Copy & Send: Customize the bracketed fields for your offer and start outreach today.",
  ],

  faqs: [
    {
      question: "How will I receive the WhatsApp Outreach Scripts Pack?",
      answer:
        "Immediately after payment, your download button appears on-screen and a backup copy is emailed to you automatically.",
    },
    {
      question: "Can I customize these scripts for my industry?",
      answer:
        "Yes. Every script uses clear fill-in-the-blank placeholders so you can adapt them for agencies, real estate, SaaS, coaching, or local services in under a minute.",
    },
    {
      question: "Is this a one-time payment?",
      answer:
        "Yes — pay ₹149 once for lifetime access with zero monthly fees.",
    },
  ],

  buyButtonLabel: "Get Scripts Pack Now",
  secondaryButtonLabel: "Add to cart",
  buyUrl: "#buy",
  footerNote:
    "Pay securely with Cashfree · Instant digital delivery after payment",

  finalCta: {
    headline: "Start Getting Replies Today.",
    body: "Grab the complete WhatsApp Outreach Scripts Pack once for ₹149.",
  },
};
