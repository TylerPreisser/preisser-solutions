// src/data/showcase/index.ts: lazy loader and still pre-decoder for the 5 showcase clients.
// Static per-client import factories let Vite emit five separate on-demand chunks cleanly.
import type { LoadingStill, ShowcaseClient, ShowcaseClientId, ShowcaseSlug, SiteCapture } from "@/types/showcase";
import { decodeStill } from "./still-decode";

export type { ShowcaseClientId, ShowcaseSlug };

const LOADERS: Record<ShowcaseClientId, () => Promise<{ default: ShowcaseClient }>> = {
  "duffer-golf": () => import("./clients/duffer-golf"),
  "hg-oil": () => import("./clients/hg-oil"),
  "hays-academy": () => import("./clients/hays-academy"),
  farmbooks: () => import("./clients/farmbooks"),
  "nwks-encounter": () => import("./clients/nwks-encounter"),
};

const cache = new Map<ShowcaseClientId, Promise<ShowcaseClient>>();
const loaded = new Map<ShowcaseClientId, ShowcaseClient>();

export function loadShowcase(slug: ShowcaseClientId): Promise<ShowcaseClient> {
  let p = cache.get(slug);
  if (!p) {
    const loader = LOADERS[slug];
    if (!loader) {
      return Promise.reject(new Error(`Unknown showcase client: ${slug}`));
    }
    p = loader().then((m) => {
      loaded.set(slug, m.default);
      return m.default;
    });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}

/** The client's data if it has already arrived, else null: lets the window draw it in its first frame. */
export function peekShowcase(slug: ShowcaseClientId): ShowcaseClient | null {
  return loaded.get(slug) ?? null;
}

/** The narrowest width a desktop frame renders at; a narrower view scales it down to fit. */
const DESK_RENDER_W = 1024;
/** Below this scale the client's own narrower layout reads better than a shrunken desktop. */
const MIN_SCALE = 0.8;

/** Render width and scale of a desktop-variant frame in a view this wide. */
export function frameScale(vw: number) {
  if (vw >= DESK_RENDER_W) return { w: vw, s: 1 };
  const s = vw / DESK_RENDER_W;
  if (s >= MIN_SCALE) return { w: DESK_RENDER_W, s };
  return { w: vw, s: 1 };
}

/**
 * The Website tab's view width before it is measured, from the window's own CSS (shell.css: the sheet's
 * 12 px sides, the window's min(100% - 96px, 1248px) with 12 px sides, the panel's 1 px border).
 */
export function estimateViewWidth(innerWidth: number, sheet: boolean) {
  return (sheet ? innerWidth : Math.min(innerWidth - 96, 1248)) - 26;
}

/** The loading still for a frame rendering this wide: the capture whose width is closest. */
export function loadingStill(cap: SiteCapture, renderW: number): LoadingStill {
  const all = [cap.first, ...(cap.firstAt ?? [])];
  if (!(renderW > 0)) return cap.first;
  return all.reduce((best, c) => (Math.abs(c.width - renderW) < Math.abs(best.width - renderW) ? c : best), all[0]);
}

/** The window's layout at this width, as ShowcaseLayer picks it: the sheet, and the phone variant under 600. */
function layoutNow() {
  const sheet = !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.innerWidth < 900;
  return { sheet, phone: sheet && window.innerWidth < 600 };
}

/** The still this window would show for the client, at this width. */
export function stillFor(client: ShowcaseClient): LoadingStill | undefined {
  const web = client.beats.find((b) => b.kind === "website");
  if (!web || web.kind !== "website") return undefined;
  const { sheet, phone } = layoutNow();
  const view = estimateViewWidth(window.innerWidth, sheet);
  return phone ? loadingStill(web.phone, view) : loadingStill(web.desk, frameScale(view).w);
}

const decoded = new Map<string, HTMLImageElement>();

/**
 * Fetch AND decode the client's still for this width, ahead of the tap.
 * `films`: on intent only, each walkthrough tab's first still too.
 */
export function warmShowcase(slug: ShowcaseClientId, films = false) {
  loadShowcase(slug)
    .then((c) => {
      const scenes = c.beats.flatMap((b) => (b.kind === "scene" ? [b.scene] : []));
      if (films && scenes.length) {
        const { phone } = layoutNow();
        import("./scenes/walk-first")
          .then(({ WALK_FIRST }) => {
            for (const id of scenes) {
              const f = WALK_FIRST[id];
              if (!f) continue;
              void decodeStill(phone ? f.phone : f.desk);
              if (f.poster) void decodeStill(f.poster);
            }
          })
          .catch(() => {});
      }
      const first = stillFor(c);
      if (!first || decoded.has(first.src)) return;
      const img = new Image();
      img.decoding = "async";
      img.src = first.src;
      decoded.set(first.src, img);
      img.decode().catch(() => decoded.delete(first.src));
    })
    .catch(() => {});
}
