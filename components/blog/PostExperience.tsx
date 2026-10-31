import type { Post } from "./types";
import PostMasthead from "./PostMasthead";
import ReadingSheet from "./ReadingSheet";
import { PostClose, PostLayers } from "./PostClose";
import r from "./reader.module.css";

/* ————————————————————————————————————————————————————————————————
   One renderer for every article — "the reading sheet": the navy
   masthead, the paper sheet (cover across the seam, contents spine,
   short answer, prose with margin notes, the halfway offer, FAQs,
   author and share, read next), the article's own close on azure, and
   the fixed layers (progress, slide-in). Publishing still means writing
   a data file, never a page; nothing here alters an article's copy.
   ———————————————————————————————————————————————————————————————— */

export default function PostExperience({ post, related }: { post: Post; related: readonly Post[] }) {
  return (
    <div className={r.root}>
      <PostMasthead post={post} />
      <ReadingSheet post={post} related={related} />
      <PostClose post={post} />
      <PostLayers post={post} />
    </div>
  );
}
