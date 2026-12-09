"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import GalleryRail from "./GalleryRail";
import { holdReadingChrome } from "./motion";
import type { Shot } from "./presentation";
import type { GalleryData } from "./shown";
import type { BriefBlock } from "./types";
import f from "./file.module.css";

type Props = {
  blocks: readonly BriefBlock[];
  gallery: GalleryData;
  full?: Shot & { alt: string };
};

export default function BriefArticle({ blocks, gallery, full }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (ref.current) return holdReadingChrome(ref.current, f.storyReading);
  }, { scope: ref });

  return (
    <article ref={ref} className={`${f.story} ${f.briefArticle}`} id="case-study-copy" aria-labelledby="study-title">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "heading": {
            const Heading = `h${block.level}` as const;
            return <Heading key={index} className={f.briefText}>{block.text}</Heading>;
          }
          case "paragraph":
            return <p key={index} className={f.briefText}>{block.text}</p>;
          case "field":
            return <p key={index} className={f.briefText} data-brief-field><strong>{block.label}</strong> {block.value}</p>;
          case "list":
            return (
              <ul key={index} className={f.briefText}>
                {block.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            );
          case "gallery":
            return (
              <div key={index}>
                <h2 id="brief-gallery-title" className={f.briefText}>{block.text}</h2>
                {full && (
                  <div className={f.briefCapture} tabIndex={0} aria-label={full.alt}>
                    <Image src={full.src} alt={full.alt} width={full.width} height={full.height} sizes="(min-width: 760px) 700px, 85vw" />
                  </div>
                )}
                {gallery.gallery.length > 0 && <GalleryRail data={gallery} labelledBy="brief-gallery-title" />}
              </div>
            );
        }
      })}
    </article>
  );
}
