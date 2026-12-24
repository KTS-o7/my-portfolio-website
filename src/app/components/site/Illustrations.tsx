"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer, forms } from "./IllustrationRenderer";
import styles from "./Illustrations.module.css";

function Arrow({ previous = false }: { previous?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="1.18em"
      height="1.18em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path
        transform={previous ? "rotate(180 12 12)" : undefined}
        d="M2 12h19m-8-8 8 8-8 8"
      />
    </svg>
  );
}

export default function Illustrations() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [form, setForm] = useState(0);
  const [paused, setPaused] = useState(true);
  const playback = useRef<((paused: boolean) => void) | null>(null);
  const name = forms[form][0];

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    const initial = requestAnimationFrame(sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(initial);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const art = canvas.current;
    const ctx = art?.getContext("2d");
    if (!art || !ctx) return;
    const renderer = createRenderer(ctx, form);
    const interval = form === 4 ? 65 : form < 4 ? 32 : 24;
    let visible = false,
      stopped = true,
      dirty = true;
    let pointer: number | null = null,
      x = 0,
      y = 0;
    let frameId = 0,
      last = 0;

    function schedule() {
      if (
        !frameId &&
        visible &&
        !document.hidden &&
        (dirty || (!stopped && pointer === null))
      ) {
        frameId = requestAnimationFrame(frame);
      }
    }
    function invalidate() {
      dirty = true;
      schedule();
    }
    function frame(time: number) {
      frameId = 0;
      if (!visible || document.hidden) return;
      if (dirty) {
        renderer.draw();
        dirty = false;
        last = time;
      } else if (!stopped && pointer === null && time - last > interval) {
        if (!document.querySelector("dialog[open]"))
          renderer.advance(time - last);
        last = time;
      }
      schedule();
    }
    playback.current = (value) => {
      stopped = value;
      last = performance.now();
      schedule();
    };
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      renderer.resize(width, height);
      invalidate();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = performance.now();
      schedule();
    });
    const theme = new MutationObserver(() => {
      renderer.theme();
      invalidate();
    });
    resize.observe(art);
    intersection.observe(art);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const events = new AbortController();
    const options = { signal: events.signal };
    document.addEventListener("visibilitychange", schedule, options);
    art.addEventListener(
      "pointerdown",
      (event) => {
        if (pointer !== null || event.button !== 0) return;
        art.setPointerCapture(event.pointerId);
        pointer = event.pointerId;
        x = event.clientX;
        y = event.clientY;
      },
      options,
    );
    art.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerId !== pointer) return;
        renderer.rotate((event.clientX - x) * 0.01, (event.clientY - y) * 0.01);
        x = event.clientX;
        y = event.clientY;
        invalidate();
      },
      options,
    );
    function release(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      pointer = null;
      last = performance.now();
      schedule();
    }
    art.addEventListener("lostpointercapture", release, options);
    art.addEventListener("pointercancel", release, options);
    art.addEventListener(
      "keydown",
      (event) => {
        const dx =
          event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        const dy =
          event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
        if (!dx && !dy) return;
        event.preventDefault();
        renderer.rotate(dx * 0.12, dy * 0.12);
        invalidate();
      },
      options,
    );

    return () => {
      events.abort();
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      cancelAnimationFrame(frameId);
      playback.current = null;
      art.style.removeProperty("transform");
    };
  }, [form]);

  useEffect(() => {
    playback.current?.(paused);
  }, [paused, form]);

  function change(step: number) {
    setForm((index) => (index + step + forms.length) % forms.length);
  }
  return (
    <figure className={styles.figure}>
      <div className={styles.stage}>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} aria-hidden="true" className={styles.cross} />
        ))}
        <canvas
          ref={canvas}
          className={styles.art}
          role="img"
          aria-label={
            name + " wireframe. Drag or use the arrow keys to rotate."
          }
          tabIndex={0}
        />
      </div>
      <figcaption className={styles.caption}>
        <span aria-live="polite" aria-atomic="true">
          Fig. 0{form + 1} / {name}
        </span>
        <span className={styles.drag}>Drag to rotate</span>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.pause}
            aria-label={paused ? "Play motion" : "Pause motion"}
            onClick={() => setPaused((value) => !value)}
          >
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16">
              <path
                fill="currentColor"
                d={
                  paused ? "M4 2L14 8L4 14Z" : "M4 2h2.5v12H4ZM10 2h2.5v12H10Z"
                }
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Previous form"
            onClick={() => change(-1)}
          >
            <Arrow previous />
          </button>
          <button
            type="button"
            aria-label="Next form"
            onClick={() => change(1)}
          >
            <Arrow />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
