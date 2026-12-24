"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { TocItem } from "@/lib/blog";
import styles from "./Reader.module.css";

const sizes = ["default", "large", "small"];

export default function Contents({ items, children }: { items: TocItem[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(0);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const headings = items.map(({ id }) => document.getElementById(id));
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = max > 0 ? Math.max(0, Math.min(window.scrollY / max, 1)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      let current = 0;
      headings.forEach((heading, index) => {
        if (heading && heading.getBoundingClientRect().top < 130) current = index;
      });
      setActive(fraction === 1 ? headings.length - 1 : current);
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <div className={styles.grid} data-size={sizes[size]}>
      <div ref={progress} className={styles.progress} aria-hidden="true" />
      <aside className={styles.sidebar}>
        {items.length > 0 && (
          <details open>
            <summary>In this essay</summary>
            <nav aria-label="Contents">
              {items.map(({ id, text }, index) => (
                <a key={id} href={`#${id}`} aria-current={active === index ? "location" : undefined}>
                  {text}
                </a>
              ))}
            </nav>
          </details>
        )}
        <button type="button" onClick={() => setSize((size + 1) % sizes.length)}
          aria-label={`Adjust reading size, currently ${sizes[size]}`}>
          Aa &nbsp; Text size
        </button>
      </aside>
      <div className={styles.column}>{children}</div>
    </div>
  );
}
