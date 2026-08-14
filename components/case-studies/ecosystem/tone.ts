import type { UnitSide } from "./types";

/* ————————————————————————————————————————————————————————————————
   THE TWO-COLOUR RULE.

   This is the only page on the site that runs a second accent. Gold is
   Dee Gee Graphics' own foil, lifted from their lookbook and shopfront
   channel letters; azure is the DigiClicks accent every other route
   already uses. On this page a colour is never decoration — it names
   which half of the company you are looking at:

     gold  → physical: print, signage, wraps, garments, installation
     azure → digital:  websites, search, social, paid, reporting

   Lime stays what it is site-wide, the mark of a win, and is reserved
   here for the join itself: the seam node between the two units and
   the shipped-work figures in §06.

   Tailwind reads class names as literal source text, so the variants
   are written out rather than built from `GOLD`/`AZURE` at runtime.
   The hexes below are for inline styles (gradients, the touchpoint
   ramp) where a computed value is unavoidable.
   ———————————————————————————————————————————————————————————————— */

export const GOLD = "#D6A94F";
export const AZURE = "#4D9FFF";
export const LIME = "#CEDB58";

export type Tone = {
  text: string;
  dot: string;
  border: string;
  hairline: string;
  chip: string;
  surface: string;
  glow: string;
};

export const TONE: Record<UnitSide, Tone> = {
  physical: {
    text: "text-[#D6A94F]",
    dot: "bg-[#D6A94F]",
    border: "border-[#D6A94F]/40",
    hairline: "bg-[#D6A94F]/35",
    chip: "border-[#D6A94F]/20 text-[#EBD4A0]/85 hover:border-[#D6A94F]/50 hover:text-[#F3E3BE]",
    surface: "bg-[#D6A94F]/[0.035]",
    glow: "bg-[#D6A94F]/[0.16]",
  },
  digital: {
    text: "text-[#4D9FFF]",
    dot: "bg-[#4D9FFF]",
    border: "border-[#4D9FFF]/40",
    hairline: "bg-[#4D9FFF]/35",
    chip: "border-[#4D9FFF]/20 text-[#B9D9FF]/85 hover:border-[#4D9FFF]/50 hover:text-[#DCEBFF]",
    surface: "bg-[#4D9FFF]/[0.035]",
    glow: "bg-[#4D9FFF]/[0.16]",
  },
};

/**
 * A point on the gold → azure ramp, `t` running 0 (fully physical) to
 * 1 (fully digital). Used by the touchpoint chain in §01, where the
 * colour of each link is the argument being made: one identity has to
 * survive the whole way from a truck door to a paid campaign.
 */
export function ramp(t: number): string {
  const from = [0xd6, 0xa9, 0x4f];
  const to = [0x4d, 0x9f, 0xff];
  const mix = from.map((c, i) => Math.round(c + (to[i] - c) * Math.min(Math.max(t, 0), 1)));
  return `rgb(${mix.join(" ")})`;
}
