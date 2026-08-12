import type { ComponentType } from "react";
import {
  SiFacebook,
  SiGoogleads,
  SiGooglesearchconsole,
  SiHtml5,
  SiInstagram,
  SiJavascript,
  SiMeta,
} from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { BiLogoAdobe, BiLogoCss3 } from "react-icons/bi";
import type { BrandIcon } from "./types";

/* ————————————————————————————————————————————————————————————————
   Brand marks for the technology stack, in their official colours.

   Simple Icons covers most of the set; CSS3, LinkedIn and Adobe are
   not in this release of that pack, so they come from the Boxicons and
   Font Awesome brand sets, which are visually consistent (flat, solid,
   single-path marks).

   `color` is each brand's published hex, and the marks sit on the
   page's dark cells. If a mark is ever swapped, check it still reads
   on #070707 before committing — the Simple Icons CSS glyph was
   rejected here for exactly that reason (#663399 went invisible).
   Re-tint nothing: pick a mark whose real colour survives.
   ———————————————————————————————————————————————————————————————— */

const ICONS: Record<
  BrandIcon,
  { Icon: ComponentType<{ className?: string; style?: object }>; color: string }
> = {
  html5: { Icon: SiHtml5, color: "#E34F26" },
  // The classic CSS3 shield — matches the "CSS3" label, and its blue
  // survives on dark where the newer purple CSS mark does not.
  css: { Icon: BiLogoCss3, color: "#1572B6" },
  javascript: { Icon: SiJavascript, color: "#F7DF1E" },
  "search-console": { Icon: SiGooglesearchconsole, color: "#458CF5" },
  "google-ads": { Icon: SiGoogleads, color: "#4285F4" },
  meta: { Icon: SiMeta, color: "#0467DF" },
  facebook: { Icon: SiFacebook, color: "#0866FF" },
  instagram: { Icon: SiInstagram, color: "#E4405F" },
  linkedin: { Icon: FaLinkedin, color: "#0A66C2" },
  adobe: { Icon: BiLogoAdobe, color: "#FF0000" },
};

export function TechIcon({
  name,
  className = "",
}: {
  name: BrandIcon;
  className?: string;
}) {
  const { Icon, color } = ICONS[name];
  return <Icon className={className} style={{ color }} aria-hidden />;
}
