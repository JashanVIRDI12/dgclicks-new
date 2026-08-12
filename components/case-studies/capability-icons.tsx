import type { CapabilityIcon } from "./types";

/* ————————————————————————————————————————————————————————————————
   Concept icons for capabilities and outcomes.

   These are not brands, so they are not logos — they are drawn inline
   as thin-stroke instruments, the same language the services pages use
   for their value icons. Keeping them hand-drawn means the set stays
   visually consistent and pulls no runtime icon dependency for what is
   ultimately decoration.

   Brand marks are a separate concern: see `tech-icons.tsx`.
   ———————————————————————————————————————————————————————————————— */

export function CapIcon({
  name,
  className = "h-5 w-5",
}: {
  name: CapabilityIcon;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.25,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className,
  };

  switch (name) {
    case "responsive":
      return (
        <svg {...common}>
          <rect x="2.5" y="6" width="17" height="12" rx="1.6" />
          <path d="M2.5 21.5h12" />
          <rect x="21.5" y="11" width="8" height="15" rx="1.6" />
          <path d="M24.5 23.5h2" />
        </svg>
      );
    case "cms":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="24" height="22" rx="2" />
          <path d="M4 11h24M8 8h.01M11.5 8h.01" />
          <path d="M12 11v16" />
          <path d="M15.5 16h9M15.5 21h6" />
        </svg>
      );
    case "mobile":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="14" height="26" rx="2.4" />
          <path d="M14 6.5h4M14.5 25.5h3" />
        </svg>
      );
    case "layout":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="24" height="22" rx="2" />
          <path d="M4 12h24M13 12v15" />
        </svg>
      );
    case "form":
      return (
        <svg {...common}>
          <rect x="6" y="3.5" width="20" height="25" rx="2" />
          <path d="M10.5 10h11M10.5 15h11M10.5 20h6" />
          <path d="m19.5 23.5 2 2 4-4.5" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="8.5" />
          <path d="m20.4 20.4 6.1 6.1" />
          <path d="M9 14.5c2.4-3 7.6-3 10 0" />
        </svg>
      );
    case "share":
      return (
        <svg {...common}>
          <circle cx="24" cy="7" r="3" />
          <circle cx="8" cy="16" r="3" />
          <circle cx="24" cy="25" r="3" />
          <path d="m10.6 14.5 10.8-6M10.6 17.5l10.8 6" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...common}>
          <path d="M4 26h24" />
          <path d="M8 26v-7M14.5 26v-12M21 26v-8M27 26v-16" />
        </svg>
      );
    case "gauge":
      return (
        <svg {...common}>
          <path d="M4.5 23a12 12 0 1 1 23 0" />
          <path d="m16 23 6.5-8" />
          <circle cx="16" cy="23" r="1.6" />
        </svg>
      );
    case "route":
      return (
        <svg {...common}>
          <circle cx="7" cy="7.5" r="3" />
          <circle cx="25" cy="24.5" r="3" />
          <path d="M7 10.5v6a5 5 0 0 0 5 5h8a5 5 0 0 1 5-5v-2" />
        </svg>
      );
    case "identity":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="12" />
          <circle cx="16" cy="16" r="5" />
          <path d="M16 4v7M16 21v7M4 16h7M21 16h7" />
        </svg>
      );
    case "booklet":
      return (
        <svg {...common}>
          <path d="M16 8.5S13 5.5 5 5.5v19c8 0 11 3 11 3s3-3 11-3v-19c-8 0-11 3-11 3Z" />
          <path d="M16 8.5v19" />
        </svg>
      );
    case "template":
      return (
        <svg {...common}>
          <rect x="3.5" y="6" width="11" height="20" rx="1.6" />
          <rect x="17.5" y="6" width="11" height="9" rx="1.6" />
          <rect x="17.5" y="17.5" width="11" height="8.5" rx="1.6" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="4" y="6" width="24" height="22" rx="2" />
          <path d="M4 12.5h24M11 3.5v5M21 3.5v5" />
          <path d="M10 18h3M15 18h3M20 18h3M10 23h3M15 23h3" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="m16 4 12 6-12 6L4 10l12-6Z" />
          <path d="m4 16 12 6 12-6M4 22l12 6 12-6" />
        </svg>
      );
    case "handshake":
      return (
        <svg {...common}>
          <path d="M3 12.5 8.5 8l4 3 3-1.5 3 1.5 4-3L29 12.5" />
          <path d="M23.5 12.5 20 22l-4-2.5L12 22l-3.5-9.5" />
          <path d="M12 22v3.5M20 22v3.5" />
        </svg>
      );
    case "megaphone":
      return (
        <svg {...common}>
          <path d="M25 6.5v19L11 21H6.5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2H11L25 6.5Z" />
          <path d="M11 11v10M11.5 21.5 13 28h4l-1.5-6" />
        </svg>
      );
  }
}
