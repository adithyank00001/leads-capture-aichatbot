import {
  Briefcase,
  Camera,
  Check,
  Clapperboard,
  Film,
  Flame,
  FolderArchive,
  GraduationCap,
  Infinity as InfinityIcon,
  Layers,
  MonitorPlay,
  Palette,
  Play,
  Plus,
  Plug,
  Scissors,
  Sparkles,
  UserCheck,
  Volume2,
} from "lucide-react";

import { EditingAssetsIncludedImages } from "@/components/store/editing-assets-included-images";
import { EditingAssetsReviewAvatar } from "@/components/store/editing-assets-review-avatar";
import { ProductReviewFormLazy } from "@/components/store/product-review-form-lazy";
import { ProductStars } from "@/components/store/product-stars";
import { StoreFinalCtaBuyButton } from "@/components/store/store-buy-cta-button";
import { cloudinaryDeliveryUrl } from "@/lib/store/cloudinary";
import {
  DEFAULT_STORE_ACCESS_FAQ,
  SHOW_STORE_BONUSES,
  SHOW_STORE_REVIEWS,
  appendStoreFaqIfMissing,
} from "@/lib/store/product-format";
import type { StoreProductContent } from "@/lib/store/product-content";

type Props = {
  product: StoreProductContent & { slug?: string };
};

const SOFTWARE_PLATFORMS = [
  {
    name: "Adobe Premiere Pro",
    logo: "/store/editing-assets/logos/premiere-pro.svg",
    tag: "Course + Assets",
  },
  {
    name: "Adobe After Effects",
    logo: "/store/editing-assets/logos/after-effects.svg",
    tag: "Course + Assets",
  },
  {
    name: "DaVinci Resolve",
    logo: "/store/editing-assets/logos/davinci-resolve.png",
    tag: "Course + Assets",
  },
  {
    name: "CapCut",
    logo: "/store/editing-assets/logos/capcut.svg",
    tag: "Course + Assets",
  },
  {
    name: "Filmora",
    logo: "/store/editing-assets/logos/filmora.svg",
    tag: "Course + Assets",
  },
  {
    name: "VN Editor",
    logo: "/store/editing-assets/logos/vn-editor.svg",
    tag: "Supported",
  },
  {
    name: "Final Cut Pro & X",
    logo: "/store/editing-assets/logos/final-cut-pro.svg",
    tag: "Supported",
  },
] as const;

const BUNDLE_CATEGORIES = [
  {
    title: "Cinematic Transitions",
    emoji: "🎬",
    worth: "₹499",
    image: "/store/editing-assets/categories/transitions.jpg",
    imageAlt: "Cinematic Transitions motion-blur frames and prism light trails preview",
    icon: Film,
    accentClass: "bg-orange-50 text-orange-600 border-orange-200/80",
    points: [
      "Smooth, whip-pan, speed-ramp & seamless transitions, etc.",
      "Zoom, spin, glitch, flash & cinematic effects, etc.",
      "Perfect for reels, YouTube videos, shorts & promos, etc.",
    ],
  },
  {
    title: "LUTs & Color Presets",
    emoji: "🎨",
    worth: "₹399",
    image: "/store/editing-assets/categories/luts.jpg",
    imageAlt: "LUTs & Color Presets before and after cinematic color grading split preview",
    icon: Palette,
    accentClass: "bg-sky-50 text-sky-600 border-sky-200/80",
    points: [
      "Cinematic color grading presets, etc.",
      "Moody, teal-orange, vibrant & filmic looks, etc.",
      "Ready-to-use LUTs for camera, log & phone footage, etc.",
    ],
  },
  {
    title: "Sound Effects & SFX",
    emoji: "🔊",
    worth: "₹499",
    image: "/store/editing-assets/categories/sfx.jpg",
    imageAlt: "Sound Effects & SFX multi-track waveforms and frequency equalizer preview",
    icon: Volume2,
    accentClass: "bg-amber-50 text-amber-600 border-amber-200/80",
    points: [
      "Whooshes, hits, risers, sub-drops & impacts, etc.",
      "SFX for transitions, motion text & storytelling, etc.",
      "Foley, ambience, UI clicks & tension risers, etc.",
    ],
  },
  {
    title: "VFX Assets & Overlays",
    emoji: "💥",
    worth: "₹499",
    image: "/store/editing-assets/categories/vfx.jpg",
    imageAlt: "VFX Assets & Overlays fire sparks, smoke wisps, and light leaks preview",
    icon: Flame,
    accentClass: "bg-rose-50 text-rose-600 border-rose-200/80",
    points: [
      "Fire, smoke, dust, embers & particle effects, etc.",
      "Light leaks, film burns, lens flares & grain overlays, etc.",
      "Motion textures & additional visual effects, etc.",
    ],
  },
  {
    title: "Plugins & Advanced Tools",
    emoji: "🔌",
    worth: "₹599",
    image: "/store/editing-assets/categories/plugins.jpg",
    imageAlt: "Plugins & Advanced Tools dark-mode video editor sliders and keyframe curves preview",
    icon: Plug,
    accentClass: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
    points: [
      "Editing plugins, presets, scripts & add-on tools, etc.",
      "Time-saving templates to speed up your workflow, etc.",
      "Title animations, lower thirds & creative toolkits, etc.",
    ],
  },
] as const;

const EDITING_COURSES = [
  {
    number: "01",
    title: "Beginner to Pro Editing Course",
    icon: Scissors,
    points: [
      "Learn video editing from scratch",
      "Understand cuts, timing and storytelling",
      "Build clean, professional edits",
    ],
  },
  {
    number: "02",
    title: "Cinematic Color Grading Mastery",
    icon: Palette,
    points: [
      "Learn how to use LUTs properly",
      "Create cinematic looks instead of random filters",
      "Make your videos look more premium",
    ],
  },
  {
    number: "03",
    title: "Transition & Effects Mastery",
    icon: Sparkles,
    points: [
      "Learn how to use transitions correctly",
      "Avoid unnecessary over-editing",
      "Create smooth, engaging edits",
    ],
  },
  {
    number: "04",
    title: "Sound Design & SFX Editing",
    icon: Volume2,
    points: [
      "Learn how to add impact to your edits",
      "Use sound effects effectively",
      "Make your videos feel more alive",
    ],
  },
  {
    number: "05",
    title: "Reels & Viral Content Editing",
    icon: Play,
    points: [
      "Learn editing for Instagram and short-form content",
      "Understand how to hook viewers in the first 3 seconds",
      "Create engaging and shareable videos",
    ],
  },
] as const;

const COURSE_SOFTWARE = SOFTWARE_PLATFORMS.slice(0, 5);

const TARGET_AUDIENCE = [
  {
    label: "Content creators and influencers",
    icon: Camera,
  },
  {
    label: "Instagram Reels and short-form video editors",
    icon: Clapperboard,
  },
  {
    label: "YouTubers",
    icon: MonitorPlay,
  },
  {
    label: "Freelance video editors",
    icon: UserCheck,
  },
  {
    label: "Digital marketing agencies",
    icon: Briefcase,
  },
  {
    label: "Beginners learning video editing",
    icon: GraduationCap,
  },
] as const;

const BUNDLE_TABLE_ROWS = [
  { item: "50GB+ Editing Assets", access: "Included" },
  { item: "1,00,000+ Editing Files", access: "Included" },
  { item: "5 Video Editing Courses", access: "Included" },
  { item: "5 Software Learning Paths", access: "Included" },
  {
    item: "9 Free Bonuses Worth ₹10,000+ (10L+ USA Clients DB, Graphics Bundle & More)",
    access: "Included",
  },
  { item: "Lifetime Access", access: "Included" },
] as const;

/**
 * Isolated visual product details for /store/product/editing-assets.
 * Keeps shared ProductDetails / ProductHero / store.css untouched.
 */
export function EditingAssetsDetails({ product }: Props) {
  const faqs = appendStoreFaqIfMissing(product.faqs, DEFAULT_STORE_ACCESS_FAQ);
  return (
    <section className="store-details" aria-label="Bundle details">
      {/* Visual Key Highlights Banner */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--store-line)] bg-white p-5 shadow-xs">
          <div className="inline-flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <FolderArchive className="size-5" />
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--store-ink)]">
            50GB+
          </p>
          <p className="text-sm text-[var(--store-muted)]">
            Premium Video Editing Assets
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--store-line)] bg-white p-5 shadow-xs">
          <div className="inline-flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Layers className="size-5" />
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--store-ink)]">
            1,00,000+
          </p>
          <p className="text-sm text-[var(--store-muted)]">
            Ready-to-Use Editing Files
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--store-line)] bg-white p-5 shadow-xs">
          <div className="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <GraduationCap className="size-5" />
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--store-ink)]">
            5 Courses
          </p>
          <p className="text-sm text-[var(--store-muted)]">
            Complete Step-by-Step Training
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--store-line)] bg-white p-5 shadow-xs">
          <div className="inline-flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <InfinityIcon className="size-5" />
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--store-ink)]">
            Lifetime
          </p>
          <p className="text-sm text-[var(--store-muted)]">
            Instant Digital Access
          </p>
        </div>
      </div>

      {/* Compatible With Popular Editing Software (Company Logos) */}
      <article className="rounded-3xl border border-[var(--store-line)] bg-white p-6 sm:p-8 shadow-xs">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--store-accent)]">
            Cross-Platform Workflow
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--store-ink)]">
            Compatible With Popular Editing Software
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--store-muted)]">
            Use the assets across supported editing workflows.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {SOFTWARE_PLATFORMS.map((app) => (
            <div
              key={app.name}
              className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-center transition-colors hover:border-orange-300 hover:bg-orange-50/30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={app.logo}
                alt={`${app.name} logo`}
                width={44}
                height={44}
                loading="lazy"
                className="size-11 rounded-xl object-contain shadow-xs"
              />
              <div>
                <p className="text-xs font-bold leading-snug text-[var(--store-ink)]">
                  {app.name}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[var(--store-muted)]">
                  {app.tag}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-[var(--store-muted)]">
          *Compatibility depends on the individual asset format and software
          version.
        </p>
      </article>

      {/* What's Inside the Bundle? (Visual Infographic + 5 Category Cards) */}
      <article className="store-included">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>What&apos;s Inside the Bundle?</h2>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
            Assets Worth ₹2,495 — Included
          </span>
        </div>
        <p className="store-included-headline">
          50GB+ of Ready-to-Use Editing Resources
        </p>
        <p className="store-included-note">
          Get access to a massive collection of resources to enhance your video
          editing workflow.
        </p>

        <EditingAssetsIncludedImages
          images={[
            {
              src: "https://res.cloudinary.com/ntv0bhpy/image/upload/v1797152012/cab5586c-d8d7-4d59-92be-a66d9bda00f0.png",
              alt: "Visual overview of the 50GB+ Video Editing Assets Bundle: Transitions, LUTs, SFX, VFX Overlays, and Plugins",
            },
          ]}
        />

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BUNDLE_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <div
                key={category.title}
                className="flex flex-col rounded-2xl border border-[var(--store-line)] bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border ${category.accentClass}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-base font-bold leading-snug text-[var(--store-ink)]">
                    <span aria-hidden="true" className="mr-1.5">
                      {category.emoji}
                    </span>
                    {category.title}
                  </h3>
                </div>
                <div className="mt-3.5 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-950 aspect-[16/9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image}
                    alt={category.imageAlt}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    className="h-full w-full object-cover"
                  />
                </div>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-[var(--store-muted)]">
                  {category.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                  <li className="pt-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-extrabold text-orange-700">
                      <Sparkles className="size-3.5 shrink-0 text-orange-500" />
                      and many more...
                    </span>
                  </li>
                </ul>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-sm font-bold text-emerald-700">
                    Worth {category.worth} — Included
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* 5 Video Editing Courses Included (Visual Mockup + 5 Course Cards + 5 Software Logos) */}
      <article className="rounded-3xl border border-[var(--store-line)] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--store-accent)]">
              Step-by-Step Training Included
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--store-ink)]">
              🎓 5 Video Editing Courses Included
            </h2>
            <p className="mt-2 text-base font-semibold text-[var(--store-ink)]">
              Don&apos;t just download editing assets. Learn how to use them!
            </p>
            <p className="mt-1.5 text-sm sm:text-base text-[var(--store-muted)]">
              Along with the asset bundle, you get access to 5 video editing
              courses covering different editing software.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-extrabold text-emerald-700">
            Courses Worth ₹999 — Included
          </span>
        </div>

        <div className="mt-6">
          <EditingAssetsIncludedImages
            images={[
              {
                src: "https://res.cloudinary.com/ntv0bhpy/image/upload/v1797152022/e824fcf7-f060-4771-9dc7-66f22f6a40d5.png",
                alt: "Preview of the 5 Complete Video Editing Courses for desktop and mobile Reels editing",
              },
            ]}
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EDITING_COURSES.map((course) => {
            const Icon = course.icon;
            return (
              <div
                key={course.number}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                    Course {course.number}
                  </span>
                  <Icon className="size-4 text-[var(--store-accent)]" />
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--store-ink)]">
                  {course.title}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[var(--store-muted)]">
                  {course.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-[var(--store-accent)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* 5 Software Courses Bar */}
        <div className="mt-6 rounded-2xl border border-orange-200/80 bg-orange-50/50 p-5">
          <p className="text-sm font-bold text-[var(--store-ink)]">
            5 Software Courses Included
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[var(--store-muted)]">
            Learn editing across these popular software platforms:
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {COURSE_SOFTWARE.map((app) => (
              <div
                key={app.name}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={app.logo}
                  alt={`${app.name} icon`}
                  width={24}
                  height={24}
                  loading="lazy"
                  className="size-6 rounded-md object-contain"
                />
                <span className="text-xs sm:text-sm font-semibold text-[var(--store-ink)]">
                  {app.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </article>

      {/* Exclusive Free Bonuses (Placed right after full core offer value stack) */}
      {SHOW_STORE_BONUSES && product.bonusIncluded.length > 0 ? (
        <div className="store-bonus-wrap !mt-0">
          <p className="store-bonus-surprise">
            Wait… we have a surprise for you.
            <span className="store-bonus-surprise-emoji" aria-hidden="true">
              😉👇
            </span>
          </p>
          <div className="store-bonus">
            <div className="store-bonus-heading">
              <span className="store-bonus-emoji" aria-hidden="true">
                🎁
              </span>
              <div className="store-bonus-heading-text">
                <p className="store-bonus-title">
                  Exclusive Free Bonuses
                  {product.bonusWorth ? ` (${product.bonusWorth})` : ""}
                </p>
                <p className="store-bonus-urgency">(Only Available Today)</p>
              </div>
            </div>
            <ul className="store-bonus-list">
              {product.bonusIncluded.map((item) => {
                const isFeaturedUsBonus = /10\s*lakhs?\+\s*usa/i.test(
                  item.label,
                );
                const isMore =
                  item.label.toLowerCase().includes("many more") ||
                  item.label.toLowerCase().includes("& more");
                return (
                  <li
                    key={item.label}
                    className={
                      isFeaturedUsBonus
                        ? "rounded-xl border border-blue-400 bg-white px-3 py-2 shadow-xs ring-1 ring-blue-200/80"
                        : isMore
                          ? "store-bonus-more"
                          : undefined
                    }
                  >
                    <span className="store-bonus-item-emoji" aria-hidden="true">
                      🔥
                    </span>
                    <span
                      className={
                        isFeaturedUsBonus
                          ? "flex flex-wrap items-center gap-x-2 gap-y-1 !font-extrabold text-blue-950"
                          : undefined
                      }
                    >
                      <span>{item.label}</span>
                      {isFeaturedUsBonus ? (
                        <span className="inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[11px] !font-extrabold uppercase tracking-wide text-white">
                          ⭐ Top Bonus
                        </span>
                      ) : null}
                      {typeof item.value === "number" ? (
                        <>
                          {" "}
                          <span className="store-category-value">
                            Value : Rs {item.value}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Who Is This Bundle For? + Everything You Need Comparison Table */}
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="min-w-0 rounded-3xl border border-[var(--store-line)] bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--store-ink)]">
            Who Is This Bundle For?
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {TARGET_AUDIENCE.map((audience) => {
              const Icon = audience.icon;
              return (
                <div
                  key={audience.label}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-sm font-medium text-[var(--store-ink)]">
                    {audience.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[var(--store-muted)]">
            Whether you&apos;re just starting or already editing professionally,
            this bundle gives you a huge collection of resources and courses to
            explore.
          </p>
        </article>

        <article className="min-w-0 rounded-3xl border border-[var(--store-line)] bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--store-ink)]">
            Everything You Need in One Bundle
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-3 sm:px-4 py-3 font-bold">What&apos;s included</th>
                  <th className="px-3 sm:px-4 py-3 text-right font-bold">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {BUNDLE_TABLE_ROWS.map((row) => (
                  <tr key={row.item} className="bg-white">
                    <td className="px-3 sm:px-4 py-3 font-medium text-[var(--store-ink)]">
                      {row.item}
                    </td>
                    <td className="px-3 sm:px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Check className="size-3.5" />
                        {row.access}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-sm font-semibold text-[var(--store-ink)]">
            One purchase. A massive collection of editing resources and learning
            materials.
          </p>
        </article>
      </div>

      {/* Customer Reviews */}
      {SHOW_STORE_REVIEWS && product.reviews.length > 0 ? (
        <section className="store-reviews" aria-label="Customer reviews">
          <h2>Customer reviews</h2>
          <ul className="store-reviews-list">
            {product.reviews.map((review) => (
              <li
                key={`${review.name}-${review.avatar}`}
                className="store-review"
              >
                <div className="store-review-head">
                  <div className="store-review-avatar">
                    <EditingAssetsReviewAvatar src={review.avatar} />
                  </div>
                  <div>
                    <p className="store-review-name">{review.name}</p>
                    <ProductStars rating={review.rating ?? 5} />
                  </div>
                </div>
                <p className="store-review-quote">{review.quote}</p>
              </li>
            ))}
          </ul>
          <ProductReviewFormLazy />
        </section>
      ) : null}

      {/* How It Works & FAQ */}
      <div className="store-details-split">
        <article>
          <h2>How It Works</h2>
          <ol>
            {product.howItWorks.map((step, index) => {
              const cleanStep = step.replace(/^\d+[\s—\.\-]+\s*/, "");
              return (
                <li key={step}>
                  <span>{index + 1}</span>
                  <p>{cleanStep}</p>
                </li>
              );
            })}
          </ol>
        </article>

        <div className="store-faq">
          <h2>Frequently Asked Questions</h2>
          <div className="divide-y divide-[var(--store-line)]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-[var(--store-ink)] marker:content-none [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus className="size-4 shrink-0 transition group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--store-muted)]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* Final Call to Action */}
      <section
        className="store-final-cta !mt-0 !text-center"
        aria-label="Final call to action"
      >
        <h2 className="store-final-cta-headline">
          {product.finalCta?.headline ??
            "Take Action Now, Don't Regret Later."}
        </h2>
        <p className="store-final-cta-body !mx-auto">
          {product.finalCta?.body ??
            "Next time the price will be higher — don't miss this opportunity."}
        </p>
        <div className="store-final-cta-actions">
          <StoreFinalCtaBuyButton
            pulse
            buttonClassName="min-h-[3.25rem] text-sm sm:text-base lg:text-lg font-black tracking-wide uppercase px-4 sm:px-6"
          >
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
              <span>Get Instant Access</span>
              <span className="font-black text-white">
                {product.currencySymbol}
                {product.price}
              </span>
              {product.compareAtPrice ? (
                <del
                  className="line-through decoration-white text-white/80 text-xs sm:text-sm font-bold"
                  style={{
                    textDecoration: "line-through",
                    textDecorationThickness: "2px",
                    textDecorationColor: "#ffffff",
                  }}
                >
                  {product.currencySymbol}
                  {product.compareAtPrice}
                </del>
              ) : null}
            </span>
          </StoreFinalCtaBuyButton>
          <div className="flex justify-center items-center pt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cloudinaryDeliveryUrl(
                "https://res.cloudinary.com/ntv0bhpy/image/upload/v1793718383/image-removebg-preview_5.png",
                { width: 700, quality: "good" },
              )}
              alt="Supported Payment Methods: UPI, Google Pay, PhonePe, Cards, NetBanking"
              loading="lazy"
              className="h-auto w-auto max-w-[190px] sm:max-w-[220px] max-h-5 object-contain"
            />
          </div>
          <p className="store-final-cta-note">{product.footerNote}</p>
        </div>
      </section>
    </section>
  );
}
