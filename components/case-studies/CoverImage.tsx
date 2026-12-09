import Image from "next/image";
import type { Cover } from "./presentation";

/* ————————————————————————————————————————————————————————————————
   A study's photograph, at the size the screen needs.

   The static export serves images unoptimised, so next/image cannot
   write a srcset; a <picture> source hands phones and tablets the
   960px file and everything wider the large one. The <img> inside is
   still next/image — lazy by default, decoded off the main thread, and
   absolutely filling whatever frame it is put in.
   ———————————————————————————————————————————————————————————————— */

export default function CoverImage({
  cover,
  sizes,
  eager = false,
  alt,
  className,
}: {
  cover?: Cover;
  sizes: string;
  eager?: boolean;
  /** Empty for a decorative copy whose link carries the name. */
  alt?: string;
  className?: string;
}) {
  if (!cover) return null;
  return (
    <picture>
      <source media="(max-width: 900px)" srcSet={cover.sm} />
      <Image
        src={cover.lg}
        alt={alt ?? cover.alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        // The one photograph above the fold goes ahead of the script chunks.
        fetchPriority={eager ? "high" : undefined}
        className={className}
        style={{ objectFit: "cover", objectPosition: cover.position ?? "50% 50%" }}
      />
    </picture>
  );
}
