"use client";

import { useEffect } from "react";

const NUMBER = /\d[\d,]*(\.\d+)?/;
const TARGETS = "[data-reveal], [data-count]";
const ease = (t: number) => 1 - (1 - t) ** 3;

/** Counts the first number inside `el` up from zero to its final value, keeping the surrounding text and separators. */
function countUp(el: HTMLElement, signal: AbortSignal) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node: Text | null = null;
  while ((node = walker.nextNode() as Text | null)) if (NUMBER.test(node.data)) break;
  if (!node) return;

  const text = node;
  const final = text.data;
  const match = final.match(NUMBER);
  if (!match) return;
  const target = Number(match[0].replace(/,/g, ""));
  const decimals = match[1] ? match[1].length - 1 : 0;
  const format = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const start = performance.now();
  const duration = 900;
  let previousFrame = final;

  const tick = (now: number) => {
    if (signal.aborted || !text.isConnected || text.data !== previousFrame) return;
    const t = Math.min(1, (now - start) / duration);
    previousFrame = t < 1 ? final.replace(NUMBER, format.format(target * ease(t))) : final;
    text.data = previousFrame;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Range Rail motion. One observer for [data-reveal] (fade and rise, staggered by --i)
 * and [data-count] (numbers count up once). Newly inserted subtrees are registered
 * as they arrive. Reduced motion shows the final state at once.
 */
export default function RrMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.motion = reduced ? "off" : "on";
    if (reduced) return;
    const themeFrame = requestAnimationFrame(() => root.classList.add("theme-ready"));

    const animation = new AbortController();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          if ("reveal" in el.dataset) el.dataset.in = "true";
          if ("count" in el.dataset) countUp(el, animation.signal);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const seen = new WeakSet<Element>();
    const observe = (el: Element) => {
      if (!el.isConnected || seen.has(el)) return;
      seen.add(el);
      io.observe(el);
    };

    document.querySelectorAll(TARGETS).forEach(observe);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(TARGETS)) observe(node);
          node.querySelectorAll(TARGETS).forEach(observe);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(themeFrame);
      animation.abort();
      io.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
