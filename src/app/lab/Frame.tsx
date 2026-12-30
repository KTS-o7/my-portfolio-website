"use client";
import { useEffect, useState, type ReactNode } from "react";
import s from "./lab.module.css";

export function Range({
  name,
  value,
  max,
  min = 1,
  change,
}: {
  name: string;
  value: number;
  max: number;
  min?: number;
  change: (n: number) => void;
}) {
  return (
    <label>
      <span className={s.row}>
        {name}
        <output>{value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}

export function Frame({
  title,
  metric,
  diagram,
  info,
  children,
  reset,
  step,
  end = false,
}: {
  title: string;
  metric: string;
  diagram: ReactNode;
  info: string;
  children: ReactNode;
  reset: () => void;
  step?: () => void;
  end?: boolean;
}) {
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing || end || !step) return;
    const timer = setTimeout(step, 900);
    return () => clearTimeout(timer);
  }, [playing, end, step]);
  function restart() {
    play(false);
    reset();
  }
  return (
    <div className={s.box}>
      <div className={s.view}>
        <div className={s.row + " " + s.bar + " " + s.code}>
          <span>{title}</span>
          <span>{metric}</span>
        </div>
        <div className={s.map}>
          <svg
            className={s.diagram}
            viewBox="0 0 480 300"
            role="img"
            aria-label={title + " · " + metric}
          >
            {diagram}
          </svg>
        </div>
        <p className={s.info}>{info}</p>
      </div>
      <div className={s.controls}>
        <div className={s.row}>
          <h2>Try it yourself</h2>
          <button onClick={restart}>↺ Reset</button>
        </div>
        {children}
        {step && (
          <div className={s.actions}>
            <button
              className={s.play}
              onClick={() => {
                if (end) reset();
                play(end || !playing);
              }}
            >
              {end ? "Replay" : playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => {
                play(false);
                if (end) reset();
                else step();
              }}
            >
              {end ? "Rewind" : "Step →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
