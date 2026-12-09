import Image from "next/image";

/* Which wordmark the site wears.

   Every set is drawn on the same 141×54 canvas as the standard logo,
   with the wordmark on exactly the same pixels, so swapping sets never
   moves or resizes anything. The Christmas hat sits in the canvas's
   existing top-left padding.

   `dark` is a version made for dark backgrounds. Without one, the light
   file is flattened to white with a CSS filter, which is how the
   standard logo has always been shown on dark backgrounds. The seasonal set
   carries its own, so the hat keeps its red on dark backgrounds.

   After the holidays: set SEASON = STANDARD. */
type LogoSet = { light: string; dark?: string };

const STANDARD: LogoSet = { light: "/logos/digi-clicks-transparent.webp" };

const CHRISTMAS: LogoSet = {
  light: "/logos/digi-clicks-christmas.webp",
  dark: "/logos/digi-clicks-christmas-dark.webp",
};

const SEASON: LogoSet = CHRISTMAS;

type BrandLogoProps = {
  /** dark = white capsule so black wordmark stays legible on glass nav */
  variant?: "light" | "dark";
  /** The logo sits on a dark surface: draw the wordmark white. */
  onDark?: boolean;
  /** Sizing only (height). Colour is `onDark`'s job. */
  className?: string;
  priority?: boolean;
};

/**
 * Official Digi Clicks wordmark. Brand chrome only —
 * never stamp onto client logos or case-study client photography.
 */
export default function BrandLogo({
  variant = "light",
  onDark = false,
  className = "h-7 sm:h-8",
  priority = false,
}: BrandLogoProps) {
  const fade = "transition-[opacity,filter] duration-300";

  const img = SEASON.dark ? (
    /* Both files stacked; the one not in use fades out, so a surface
       that changes from light to dark (the nav over the hero) cross-fades
       instead of snapping. */
    <span className={`relative inline-block ${className}`}>
      <Image
        src={SEASON.light}
        alt="Digi Clicks"
        width={141}
        height={54}
        priority={priority}
        className={`block h-full w-auto object-contain ${fade} ${onDark ? "opacity-0" : ""}`}
      />
      <Image
        src={SEASON.dark}
        alt=""
        aria-hidden
        width={141}
        height={54}
        priority={priority}
        className={`absolute inset-0 block h-full w-auto object-contain ${fade} ${onDark ? "" : "opacity-0"}`}
      />
    </span>
  ) : (
    <Image
      src={SEASON.light}
      alt="Digi Clicks"
      width={141}
      height={54}
      priority={priority}
      className={`w-auto object-contain ${fade} ${onDark ? "brightness-0 invert" : ""} ${className}`}
    />
  );

  if (variant === "dark") {
    return (
      <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1.5 shadow-[0_1px_0_rgba(255,255,255,0.4)]">
        {img}
      </span>
    );
  }

  return img;
}
