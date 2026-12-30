"use client";

import { useRef, useState, type ReactNode } from "react";
import s from "./lab.module.css";

type Step = { title: string; body: string; action: string };

export default function Guide({
  steps,
  children,
}: {
  steps: readonly Step[];
  children: (index: number, sandbox: boolean) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const guide = useRef<HTMLDivElement>(null);
  const step = steps[index];
  const sandbox = index === steps.length;

  function move(next: number) {
    setIndex(next);
    const element = guide.current;
    if (!element) return;
    if (next === steps.length || sandbox)
      element.focus({ preventScroll: true });
    if (element.getBoundingClientRect().top < 0) {
      element.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  return (
    <div
      ref={guide}
      className={s.guide}
      tabIndex={-1}
      role="region"
      aria-label={sandbox ? "Free play" : "Guided experiment"}
    >
      <div className={s.toolbar}>
        {sandbox ? (
          <>
            <span className={s.code}>Free play</span>
            <button onClick={() => move(0)}>↺ Restart guide</button>
          </>
        ) : (
          <>
            <span className={s.code}>
              Step {index + 1} of {steps.length}
            </span>
            <div className={s.track} aria-hidden>
              {steps.map((item, i) => (
                <span key={item.title} data-active={i <= index} />
              ))}
            </div>
            <button onClick={() => move(steps.length)}>
              Skip to free play →
            </button>
          </>
        )}
      </div>
      {sandbox ? (
        children(index, true)
      ) : (
        <div className={s.lesson}>
          <div className={s.map}>{children(index, false)}</div>
          <div className={s.story}>
            <div aria-live="polite" aria-atomic="true">
              <h2>{step.title}</h2>
              <p>{step.body}</p>
            </div>
            <div className={s.navigation}>
              <button disabled={index === 0} onClick={() => move(index - 1)}>
                ← Back
              </button>
              <button className={s.next} onClick={() => move(index + 1)}>
                {step.action} →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
