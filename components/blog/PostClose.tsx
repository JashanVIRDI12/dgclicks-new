"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, X } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { askDigi, track } from "@/lib/track";
import type { Post } from "./types";
import { offerFor, offerHref, primaryLever } from "./levers";
import { revealOnScroll, revealTitle } from "./reveal";
import r from "./reader.module.css";

/* ————————————————————————————————————————————————————————————————
   ARTICLE — the close, and the two fixed layers.

   The close is the article's own CTA (its data file's `cta`), set on
   azure like the services route's close. A plain "/contact" button is
   sent with the article's offer pre-filled, so the reader lands on a
   work order that already names the topic.

   The layers live on <body> (portalled), outside the smooth-scroll
   wrapper whose transform would otherwise drag "fixed" along with the
   page:
   - a reading-progress hairline across the top of the window;
   - one slide-in offer, shown once the reader is past halfway (in
     HubSpot's test a slide-in out-clicked the end-of-post CTA by
     192%), hidden while the halfway card or the close is on screen,
     and gone for the session once dismissed.
   Read depth (25/50/75/100%) is reported from the same trigger.
   ———————————————————————————————————————————————————————————————— */

const DEFAULT_CTA = {
  title: "Reading about it is the easy part.",
  copy: "Tell us what the business needs to achieve, and we will show you what the strategy would look like and what we would measure it against.",
  label: "Book a conversation",
  href: "/contact",
};

export function PostClose({ post }: { post: Post }) {
  const ref = useRef<HTMLElement>(null);
  const cta = post.cta ?? DEFAULT_CTA;
  const offer = offerFor(post);
  const href = /^\/contact\/?$/.test(cta.href) ? offerHref(offer, post) : cta.href;

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion() || !ref.current || !contextSafe) return;
      const q = gsap.utils.selector(ref);
      revealTitle(q<HTMLElement>("[data-close-title]")[0], contextSafe, "top 86%");
      revealOnScroll(q("[data-close-rise]"), { y: 20 }, contextSafe, { start: "top 94%", duration: 0.7 });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="post-close" className={r.close} aria-labelledby="post-close-title">
      <div className="wrap">
        <h2 id="post-close-title" className={r.closeTitle} data-close-title>
          {cta.title}
        </h2>
        <div className={r.closeBottom}>
          <p data-close-rise>{cta.copy}</p>
          <div className={r.closeActions} data-close-rise>
            <Link
              href={href}
              className={r.primaryInk}
              onClick={() => track("blog_cta_click", { cta_position: "close", offer: offer.title, post_slug: post.slug })}
            >
              {cta.label}
              <ArrowUpRight size={18} aria-hidden />
            </Link>
            <button
              type="button"
              className={r.ghostInk}
              onClick={() => {
                track("blog_ask_digi", { position: "close", post_slug: post.slug });
                askDigi(`About “${post.title}”: `);
              }}
            >
              <span className={r.visor} aria-hidden />
              Ask Digi
            </button>
          </div>
        </div>
        <p className={r.closeNote} data-close-rise>
          A human replies within one business day. Based in Caledon, Ontario.
        </p>
      </div>
    </section>
  );
}

const DISMISSED = "dg-blog-offer-dismissed";

export function PostLayers({ post }: { post: Post }) {
  const [mounted, setMounted] = useState(false);
  const [past, setPast] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const barRef = useRef<HTMLSpanElement>(null);
  const viewed = useRef(false);
  const offer = offerFor(post);
  const lever = primaryLever(post);

  useEffect(() => {
    setMounted(true);
    try {
      setDismissed(sessionStorage.getItem(DISMISSED) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  useGSAP(
    () => {
      if (!mounted) return;
      const article = document.getElementById("article-body");
      if (!article) return;
      const fired: number[] = [];
      const st = ScrollTrigger.create({
        trigger: article,
        start: "top 112px",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (barRef.current) gsap.set(barRef.current, { scaleX: self.progress });
          setPast(self.progress > 0.45);
          for (const t of [25, 50, 75, 100]) {
            if (!fired.includes(t) && self.progress * 100 >= t - 0.5) {
              fired.push(t);
              track("blog_read_depth", { percent: t, post_slug: post.slug });
            }
          }
        },
      });
      return () => st.kill();
    },
    { dependencies: [mounted, post.slug] },
  );

  // The slide-in steps aside for the halfway card and the close.
  useEffect(() => {
    if (!mounted) return;
    const els = [document.querySelector("[data-offer-card]"), document.getElementById("post-close")].filter(
      (e): e is Element => Boolean(e),
    );
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      setBlocked(Array.from(seen.values()).some(Boolean));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mounted]);

  const on = mounted && past && !blocked && !dismissed;

  useEffect(() => {
    if (on && !viewed.current) {
      viewed.current = true;
      // From lg the spine's offer stands in for the slide-in.
      const where = window.matchMedia("(min-width: 1024px)").matches ? "spine_lit" : "slide_in";
      track("blog_offer_view", { cta_position: where, offer: offer.title, post_slug: post.slug });
    }
  }, [on, offer.title, post.slug]);

  if (!mounted) return null;

  return createPortal(
    <div className={r.layer}>
      <div className={r.progress} aria-hidden>
        <span ref={barRef} />
      </div>
      <aside className={r.slide} data-on={on} aria-label={offer.title}>
        <span className={r.slideKicker}>{lever ? `${lever.verb} · free, no retainer` : "Free, no retainer"}</span>
        <span className={r.slideTitle}>{offer.title}</span>
        <span className={r.slideLine}>{offer.line.split(". ")[0].replace(/\.$/, "")}.</span>
        <Link
          href={offerHref(offer, post)}
          className={r.slideLink}
          tabIndex={on ? undefined : -1}
          onClick={() => track("blog_cta_click", { cta_position: "slide_in", offer: offer.title, post_slug: post.slug })}
        >
          <span className={r.slideActionLong}>{offer.action}</span>
          <span className={r.slideActionShort}>{offer.title}</span>
          <ArrowUpRight size={17} aria-hidden />
        </Link>
        <button
          type="button"
          className={r.slideClose}
          aria-label="Dismiss"
          tabIndex={on ? undefined : -1}
          onClick={() => {
            setDismissed(true);
            try {
              sessionStorage.setItem(DISMISSED, "1");
            } catch {
              /* ignore */
            }
            track("blog_offer_dismiss", { cta_position: "slide_in", offer: offer.title, post_slug: post.slug });
          }}
        >
          <X size={17} />
        </button>
      </aside>
    </div>,
    document.body,
  );
}
