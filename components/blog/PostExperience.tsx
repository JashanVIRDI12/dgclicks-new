import type { Post } from "./types";
import PostHero from "./PostHero";
import PostBody from "./PostBody";
import { Closing, Faqs, KeepReading } from "./PostProof";

/* ————————————————————————————————————————————————————————————————
   One renderer for every article — masthead, body with its contents
   rail, FAQs, the keep-reading rail, and the closing CTA. Publishing
   means writing a data file, never a page.
   ———————————————————————————————————————————————————————————————— */

export default function PostExperience({
  post,
  related,
}: {
  post: Post;
  related: readonly Post[];
}) {
  return (
    <>
      <PostHero post={post} />
      <PostBody post={post} />
      <Faqs post={post} />
      <KeepReading posts={related} />
      <Closing post={post} />
    </>
  );
}
