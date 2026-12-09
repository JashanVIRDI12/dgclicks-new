"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/brand-logo";

/* ————————————————————————————————————————————————————————————————
   PRIMARY NAVIGATION

   Logo | Home | About us | Services ▾ | Case Studies ▾ | AI Solutions
        | Blog | Contact | Get in Touch

   Two items open a panel. Both are also real destinations, so the
   trigger stays a link — clicking "Services" goes to /services, and
   the panel is an extra way in rather than a gate in front of it. It
   opens on hover, on keyboard focus, and closes on Escape, on an
   outside click, and on every route change.

   Desktop switches on at `lg`, not `md`: seven items plus the brand
   and the CTA need about 960px, so a 768px bar would have wrapped or
   overflowed. Between 768 and 1023 the drawer is still the right
   answer.
   ———————————————————————————————————————————————————————————————— */

type NavChild = {
  label: string;
  href: string;
  /** One line under the label. Keeps a long panel scannable. */
  desc: string;
};

type NavItem = {
  label: string;
  href: string;
  children?: readonly NavChild[];
};

/* Mirrors app/services/*. Held here rather than imported from
   `showcase-data` on purpose: that module carries the full marketing
   copy and image imports for the services page, and the navbar renders
   on every route. */
const SERVICES: readonly NavChild[] = [
  {
    label: "Website Development",
    href: "/services/website-development",
    desc: "Fast, accessible builds",
  },
  {
    label: "Search Engine Optimization",
    href: "/services/seo-services",
    desc: "Rankings that compound",
  },
  {
    label: "Social Media Management",
    href: "/services/social-media-management",
    desc: "Strategy, creative, community",
  },
  {
    label: "Performance Marketing",
    href: "/services/performance-marketing",
    desc: "Paid demand you can prove",
  },
  {
    label: "Creative Design Solutions",
    href: "/services/creative-design-services",
    desc: "One system, every campaign",
  },
  {
    label: "AI Solutions",
    href: "/services/ai-solutions",
    desc: "Automation built to your process",
  },
];

/* Mirrors CASE_STUDIES in components/case-studies/studies/index.ts, in
   registry order. Kept as a short local list for the same reason as
   SERVICES — the registry pulls in every study's data file. The panel
   ends on "View all case studies", so a study missing from here is
   still one click away. */
const CASE_STUDIES: readonly NavChild[] = [
  { label: "Active Coach", href: "/case-studies/active-coach", desc: "Charter transport" },
  { label: "Harrier Transport", href: "/case-studies/harrier-transport", desc: "Freight & logistics" },
  { label: "HK United", href: "/case-studies/hk-united", desc: "Fleet & logistics" },
  { label: "Payless Towing", href: "/case-studies/payless-towing", desc: "Towing & recovery" },
  { label: "Phantom Logistics", href: "/case-studies/phantom-logistics", desc: "Trucking & warehousing" },
  { label: "Prince George Towing", href: "/case-studies/prince-george-towing", desc: "Towing & roadside" },
  { label: "Bridge for Freight", href: "/case-studies/bridge-for-freight", desc: "Supply chain" },
  { label: "Active Truck Center", href: "/case-studies/active-truck-center", desc: "Freight & Transportation" },
  { label: "LabelBros", href: "/case-studies/label-bros", desc: "Labels & stickers" },
  { label: "Dee Gee Graphics", href: "/case-studies/dee-gee-graphics", desc: "Print, signage & digital" },
];

const NAV: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about" },
  { label: "Services", href: "/services", children: SERVICES },
  { label: "Case Studies", href: "/case-studies", children: CASE_STUDIES },
  { label: "AI Solutions", href: "/ai" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** Which desktop panel is open, by nav index. */
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  /** Which mobile section is expanded, by nav index. */
  const [openSection, setOpenSection] = useState<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  /* The home hero is a light stage, and the dark glass bar turns a muddy
     grey over it. While the bar sits over that hero it goes light —
     white glass, dark ink, the logo in its own colours — and returns to
     the dark bar once the hero has scrolled out from under it. */
  const [overHero, setOverHero] = useState(pathname === "/");

  const closeAll = useCallback(() => {
    setIsOpen(false);
    setOpenMenu(null);
    setOpenSection(null);
  }, []);

  /* Navigating is always a reason to close everything. */
  useEffect(() => {
    closeAll();
  }, [pathname, closeAll]);

  useEffect(() => {
    const hero = pathname === "/" ? document.getElementById("hero") : null;
    if (!hero) {
      setOverHero(false);
      return;
    }
    // Compare scroll position with the hero's layout box, not its live
    // rect: ScrollSmoother eases the content after the native scroll, so
    // the rect is still catching up when the last scroll event fires.
    const update = () =>
      setOverHero(window.scrollY < hero.offsetTop + hero.offsetHeight - 88);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Escape closes whatever is open; an outside click closes the
     desktop panels. The drawer keeps its own scroll lock. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [closeAll]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  /** A parent lights up for its own route and anything beneath it. */
  const isBranchActive = (item: NavItem) =>
    isActive(item.href) || Boolean(item.children?.some((c) => isActive(c.href)));

  /* The open drawer always uses the dark sheet — it covers page content. */
  const light = overHero && !isOpen;

  return (
    /* Full-width fixed rail; flexbox does the centering, so no transform
       tricks that can be overridden and push the bar off screen. */
    <header data-site-nav className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-5">
      <div
        ref={barRef}
        /* overflow stays visible on desktop so the panels can hang
           below the pill; the drawer clips itself from the inside. */
        className={`pointer-events-auto w-full max-w-6xl overflow-hidden border backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 lg:w-auto lg:overflow-visible ${
          isOpen ? "rounded-[28px]" : "rounded-full"
        } ${
          isOpen
            /* The open drawer is tall enough to sit over page content,
               so it trades translucency for legibility. */
            ? "border-white/15 bg-[#0b0e14]/95 shadow-[0_8px_30px_-10px_rgba(0,0,0,0.5)]"
            : light
              ? "border-[rgba(15,27,45,0.08)] bg-white/70 shadow-[0_12px_32px_-18px_rgba(15,27,45,0.35)]"
            : scrolled || openMenu !== null
              ? "border-white/15 bg-[#0b0e14]/70 shadow-[0_8px_30px_-10px_rgba(0,0,0,0.5)]"
              : "border-white/10 bg-[#0b0e14]/40"
        }`}
      >
        {/* hairline sheen — the one bit of "glass" detail, kept understated */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        <div className="relative flex h-14 items-center justify-between pl-4 pr-2 sm:pl-5 sm:pr-2.5 lg:justify-start lg:gap-3">
          {/* Brand */}
          <Link
            href="/"
            aria-label="Digi Clicks — home"
            onClick={closeAll}
            className="shrink-0"
          >
            <BrandLogo priority onDark={!light} className="h-9 sm:h-11" />
          </Link>

          {/* Desktop links */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV.map((item, i) =>
              item.children ? (
                <Dropdown
                  key={item.href}
                  item={item}
                  light={light}
                  open={openMenu === i}
                  active={isBranchActive(item)}
                  isActive={isActive}
                  onOpen={() => setOpenMenu(i)}
                  onClose={() => setOpenMenu((cur) => (cur === i ? null : cur))}
                />
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onPointerEnter={() => setOpenMenu(null)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${
                    light
                      ? isActive(item.href)
                        ? "bg-[#0F1B2D]/[0.06] text-[#0B1830]"
                        : "text-[#0F1B2D]/70 hover:text-[#0B1830]"
                      : isActive(item.href)
                        ? "bg-white/10 text-white"
                        : "text-white/60 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          {/* CTA + burger */}
          <div className="flex shrink-0 items-center gap-2 lg:ml-1">
            <Link
              href="/contact"
              className={`hidden shrink-0 items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-[opacity,background-color,color] duration-300 hover:opacity-90 sm:inline-flex ${
                light ? "bg-[#0B1830] text-white" : "bg-white text-[#0b0e14]"
              }`}
            >
              Get in Touch
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-expanded={isOpen}
              aria-controls="nav-mobile"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors lg:hidden ${
                light
                  ? "text-[#0F1B2D]/80 hover:text-[#0B1830]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          id="nav-mobile"
          className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <nav
              className="max-h-[70vh] flex-col gap-1 overflow-y-auto border-t border-white/10 px-3 pb-4 pt-2 flex"
              aria-label="Mobile"
            >
              {NAV.map((item, i) =>
                item.children ? (
                  <MobileSection
                    key={item.href}
                    item={item}
                    expanded={openSection === i}
                    active={isBranchActive(item)}
                    isActive={isActive}
                    onToggle={() =>
                      setOpenSection((cur) => (cur === i ? null : i))
                    }
                    onNavigate={closeAll}
                  />
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeAll}
                    className={`rounded-xl px-4 py-3 text-[15px] transition-colors ${
                      isActive(item.href)
                        ? "bg-white/10 text-white"
                        : "text-white/65 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                ),
              )}
              <Link
                href="/contact"
                onClick={closeAll}
                className="mt-2 rounded-full bg-white px-4 py-3 text-center text-sm font-medium text-[#0b0e14]"
              >
                Get in Touch
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ———————————————————————— Desktop dropdown ————————————————————————
   The wrapper owns the hover, and the panel sits inside it under a
   transparent gap, so moving the pointer from the trigger down into
   the panel never crosses dead space and closes it. */
function Dropdown({
  item,
  light,
  open,
  active,
  isActive,
  onOpen,
  onClose,
}: {
  item: NavItem;
  /** The bar is in its light, over-the-hero state. */
  light: boolean;
  open: boolean;
  active: boolean;
  isActive: (href: string) => boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="relative"
      onPointerEnter={onOpen}
      onPointerLeave={onClose}
      onFocusCapture={onOpen}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onClose();
      }}
    >
      <Link
        href={item.href}
        aria-expanded={open}
        aria-current={isActive(item.href) ? "page" : undefined}
        className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${
          light
            ? active
              ? "bg-[#0F1B2D]/[0.06] text-[#0B1830]"
              : "text-[#0F1B2D]/70 hover:text-[#0B1830]"
            : active
              ? "bg-white/10 text-white"
              : "text-white/60 hover:text-white"
        }`}
      >
        {item.label}
        <ChevronDown
          aria-hidden
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </Link>

      {/* pt-3 is the bridge between trigger and panel */}
      <div
        className={`absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3 transition-all duration-200 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0"
        }`}
      >
        {/* Solid, not glass. The pill above already runs a
            backdrop-filter, and a nested one samples an
            already-filtered backdrop only within the ancestor's box —
            which left the lower half of the panel washed out. A menu
            has to be readable more than it has to be translucent. */}
        <ul
          className={`overflow-hidden rounded-2xl border p-1.5 ${
            (item.children?.length ?? 0) > 6 ? "grid w-[34rem] grid-cols-2 gap-x-1" : "w-[19rem]"
          } ${
            light
              ? "border-[rgba(15,27,45,0.08)] bg-white shadow-[0_24px_60px_-24px_rgba(15,27,45,0.4)]"
              : "border-white/12 bg-[#0d1117] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
          }`}
        >
          {item.children?.map((child) => (
            <li key={child.href}>
              <Link
                href={child.href}
                tabIndex={open ? undefined : -1}
                aria-current={isActive(child.href) ? "page" : undefined}
                className={`block rounded-xl px-3.5 py-2.5 transition-colors duration-150 ${
                  light
                    ? isActive(child.href)
                      ? "bg-[#0F1B2D]/[0.06]"
                      : "hover:bg-[#0F1B2D]/[0.05]"
                    : isActive(child.href)
                      ? "bg-white/10"
                      : "hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className={`block text-sm leading-tight ${
                    light ? "text-[#0B1830]" : "text-white"
                  }`}
                >
                  {child.label}
                </span>
                <span
                  className={`mt-0.5 block text-xs leading-tight ${
                    light ? "text-[#51617A]" : "text-white/45"
                  }`}
                >
                  {child.desc}
                </span>
              </Link>
            </li>
          ))}
          <li
            className={`col-span-full mt-1 border-t pt-1 ${
              light ? "border-[rgba(15,27,45,0.08)]" : "border-white/10"
            }`}
          >
            <Link
              href={item.href}
              tabIndex={open ? undefined : -1}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-150 ${
                light
                  ? "text-[#0F1B2D]/70 hover:bg-[#0F1B2D]/[0.05] hover:text-[#0B1830]"
                  : "text-white/60 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              View all {item.label.toLowerCase()}
              <span aria-hidden>→</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ———————————————————— Mobile accordion section ————————————————————
   The parent stays a link to its own index page; a separate square
   button opens the children, so neither action steals the other. */
function MobileSection({
  item,
  expanded,
  active,
  isActive,
  onToggle,
  onNavigate,
}: {
  item: NavItem;
  expanded: boolean;
  active: boolean;
  isActive: (href: string) => boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const panelId = `nav-section-${item.href.replace(/\W+/g, "-")}`;

  return (
    <div>
      <div
        className={`flex items-center rounded-xl transition-colors ${
          active ? "bg-white/10" : "hover:bg-white/5"
        }`}
      >
        <Link
          href={item.href}
          onClick={onNavigate}
          className={`flex-1 px-4 py-3 text-[15px] ${
            active ? "text-white" : "text-white/65"
          }`}
        >
          {item.label}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={`${expanded ? "Hide" : "Show"} ${item.label} links`}
          className="mr-1 flex h-10 w-10 items-center justify-center rounded-lg text-white/55 transition-colors hover:text-white"
        >
          <ChevronDown
            aria-hidden
            className={`h-4 w-4 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="ml-4 mt-1 space-y-0.5 border-l border-white/10 pl-2">
            {item.children?.map((child) => (
              <li key={child.href}>
                <Link
                  href={child.href}
                  onClick={onNavigate}
                  tabIndex={expanded ? undefined : -1}
                  aria-current={isActive(child.href) ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive(child.href)
                      ? "bg-white/10 text-white"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Navbar;
