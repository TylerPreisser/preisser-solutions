import { useEffect, useRef } from "react";

export function ReadFollow() {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>("[data-track]");
    const read = root?.querySelector<HTMLElement>(".fb-read");
    if (!root || !read || typeof IntersectionObserver === "undefined") return;
    let onScreen = false;
    let armed = root.hasAttribute("data-track-armed");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) onScreen = e.isIntersecting;
    });
    io.observe(read);
    const mo = new MutationObserver(() => {
      const now = root.hasAttribute("data-track-armed");
      const collapsed = now && !armed;
      armed = now;
      if (!collapsed || !onScreen || !window.matchMedia("(max-width: 1023px)").matches) return;
      const nav = parseFloat(getComputedStyle(read).getPropertyValue("--nav-height")) || 80;
      const top = read.getBoundingClientRect().top;
      if (top < nav) window.scrollTo({ top: window.scrollY + top - nav, behavior: "instant" });
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-track-armed"] });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return <span ref={ref} hidden />;
}
