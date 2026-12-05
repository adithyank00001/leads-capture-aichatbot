import { useId } from "react";

import { cn } from "@/lib/utils";

/** Official Cashfree Payments emblem mark + wordmark for storefront security badges. */
export function CashfreeLogo({ className }: { className?: string }) {
  const uid = useId();
  const outerGradId = `${uid}-cf-outer`;
  const midGradId = `${uid}-cf-mid`;
  const innerGradId = `${uid}-cf-inner`;

  return (
    <span
      className={cn(
        "store-cashfree-logo-sm inline-flex items-center gap-1.5",
        className,
      )}
    >
      <svg
        viewBox="0 0 29 25"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        focusable="false"
        className="size-4 shrink-0"
      >
        <path
          d="M26.2948 5.88102L26.2965 5.88248C27.443 6.79962 28.0162 8.27191 27.7862 9.72359L27.7831 9.74322L27.7794 9.76308L25.0011 24.5005L22.54 22.0197L25.0011 9.27661C25.0695 8.83187 24.8917 8.37116 24.5367 8.08612L19.4719 3.77525L20.8364 1.15039L26.2948 5.88102Z"
          fill={`url(#${outerGradId})`}
        />
        <path
          d="M22.5963 5.3319C22.5869 5.4353 22.5681 5.52931 22.5493 5.62331L22.0792 8.17086L20.0111 19.3857L17.5764 16.9321L19.7573 5.10629C19.8513 4.59866 19.7103 4.06283 19.3813 3.66801C19.0429 3.26379 18.554 3.03817 18.0276 3.03817H3.81405L0.993896 0.199219H18.0276C19.4001 0.199219 20.688 0.800854 21.5622 1.85371C22.3801 2.83136 22.7467 4.08163 22.5963 5.3413V5.3319Z"
          fill={`url(#${midGradId})`}
        />
        <path
          d="M17.0491 7.09986L15.6014 14.9399L13.1667 12.4864V12.4393L13.6931 9.60039L14.0221 7.8331H8.56039L5.74023 4.99414H15.2912C15.5398 4.99414 16.0226 4.99414 16.4629 4.99414C16.9514 4.99414 17.3242 5.43068 17.2463 5.91299C17.1744 6.35768 17.0939 6.84865 17.0491 7.09986Z"
          fill={`url(#${innerGradId})`}
        />
        <defs>
          <linearGradient
            id={outerGradId}
            x1="21.1606"
            y1="1.92521"
            x2="21.1606"
            y2="24.5005"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#00ADA1" />
            <stop offset="0.668269" stopColor="#00AD5B" />
          </linearGradient>
          <linearGradient
            id={midGradId}
            x1="4.74277"
            y1="0.199219"
            x2="4.74277"
            y2="19.3857"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#00ADA1" />
            <stop offset="0.668269" stopColor="#00AD5B" />
          </linearGradient>
          <linearGradient
            id={innerGradId}
            x1="7.70472"
            y1="4.99414"
            x2="7.70472"
            y2="14.9399"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FBB016" />
            <stop offset="0.668269" stopColor="#FF8FA7" />
          </linearGradient>
        </defs>
      </svg>
      <span className="font-semibold tracking-tight text-[#1F074F]">
        Cashfree
      </span>
    </span>
  );
}
