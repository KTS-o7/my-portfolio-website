"use client";

import { Fragment, useEffect, useState } from "react";
import styles from "./lab.module.css";

const nodes = [
  { name: "Orders", x: 94, track: "M280 110 C240 170 94 135 94 230" },
  { name: "Stock", x: 310, track: "M310 110 V230" },
  { name: "Billing", x: 526, track: "M340 110 C380 170 526 135 526 230" },
];

function Server({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="var(--ink)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path fill="url(#tx-hatch)" stroke="none" d="M-47 7 0 -14 61 10 13 32Z" />
      {[0, -17, -34].map((d) => (
        <g key={d} transform={`translate(0 ${d})`}>
          <path fill="var(--bg)" d="M-45 -14 0 -34 45 -14V0L0 20 -45 0Z" />
          <path fill="url(#tx-hatch)" d="M0 6 45 -14V0L0 20Z" />
          <path
            fill={d === -34 ? "currentColor" : "var(--panel)"}
            d="M-45 -14 0 -34 45 -14 0 6Z"
          />
          <path d="M-37 -3l16 7m-16 -11 16 7" strokeWidth="1" />
          <circle cx="-9" cy="9" r="2.7" stroke="none" fill="var(--accent)" />
        </g>
      ))}
      <path d="M-16 -48 0 -55 16 -48 0 -41Z" fill="var(--bg)" />
    </g>
  );
}

const defaults = { delay: 200, limit: 700, no: false };

export default function Simulation() {
  const [params, setParams] = useState(defaults);
  const { delay, limit, no } = params;
  const [time, setTime] = useState(0);
  const [reduced, setReduced] = useState(true);
  const [playing, setPlaying] = useState(false);

  const decision = Math.min(200 + delay, limit);
  const timeout = decision < 200 + delay;
  const abort = timeout || no;
  const decided = time >= decision;
  const done = time >= decision + 100;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() {
      setReduced(preference.matches);
      if (preference.matches) setPlaying(false);
    }
    syncMotion();
    preference.addEventListener("change", syncMotion);
    return () => preference.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (!playing || done) return;
    let last = performance.now();
    let frame: number;
    function tick(now: number) {
      const elapsed = Math.min(100, now - last) / 11;
      last = now;
      setTime((previous) => Math.min(previous + elapsed, decision + 100));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, decision, done]);

  function restart(next: typeof defaults) {
    setParams(next);
    setPlaying(false);
    setTime(0);
  }
  function step() {
    setPlaying(false);
    const milestones = [100, 200, 100 + delay, decision, decision + 100];
    const next = milestones
      .sort((a, b) => a - b)
      .find((t) => t > time && (t <= decision || t === decision + 100));
    setTime(next ?? 0);
  }

  const phase = done
    ? abort
      ? "Aborted"
      : "Committed"
    : decided
      ? abort
        ? "02 / Abort"
        : "02 / Commit"
      : time < 100
        ? "01 / Prepare"
        : "01 / Voting";
  function describe() {
    if (done)
      return abort
        ? `${timeout ? "Billing missed the deadline" : "Billing said no"}. No order, one copy still available, ₹800 in your wallet.`
        : "All three saved the purchase. You got the last copy and have ₹300 left in your wallet.";
    if (decided) {
      if (timeout)
        return "Billing missed the deadline. The coordinator sends ABORT to everyone.";
      if (no)
        return "Billing voted no. The coordinator sends ABORT to everyone.";
      return "All three voted yes. The coordinator records COMMIT and sends it to everyone.";
    }
    if (time < 100)
      return "The coordinator asks each database to prepare its part of the order.";
    if (time < 200)
      return "Each database checks whether it can commit and sends back a vote.";
    return "Orders and Stock voted yes. Both must hold their changes while they wait for Billing.";
  }

  return (
    <div className={styles.box}>
      <div className={styles.view}>
        <div className={`${styles.row} ${styles.bar}`}>
          <span className={styles.code}>{phase}</span>
          <span className={styles.clock}>
            {Math.floor(Math.min(time, decision + 100))} ms
          </span>
        </div>
        <div className={styles.map}>
          <svg
            viewBox="0 0 620 365"
            role="img"
            aria-label="A coordinator exchanges messages with Orders, Stock and Billing"
          >
            <defs>
              <pattern
                id="tx-hatch"
                patternUnits="userSpaceOnUse"
                width="5"
                height="5"
              >
                <path d="M0 5L5 0" stroke="var(--ink)" strokeOpacity=".55" />
              </pattern>
            </defs>
            {nodes.map(({ track }) => (
              <path
                key={track}
                d={track}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="1.6"
                strokeDasharray="5 5"
              />
            ))}
            <text x="310" y="27">
              Coordinator
            </text>
            <g color="var(--accent)">
              <Server x={310} y={109} />
            </g>
            {nodes.map(({ name, x, track }) => {
              const billing = name === "Billing";
              const sent =
                billing && timeout && 100 + delay >= decision
                  ? Infinity
                  : 100 + (billing ? delay : 0);
              const refused = billing && no && time >= sent;
              const label = done
                ? abort
                  ? "ROLLED BACK"
                  : "COMMITTED"
                : time < 100
                  ? "IDLE"
                  : time < sent
                    ? "CHECKING"
                    : refused
                      ? "VOTE NO"
                      : "VOTE YES";
              const color = done
                ? abort
                  ? "var(--panel)"
                  : "var(--accent)"
                : time >= sent && !refused
                  ? "var(--accent)"
                  : "var(--bg)";
              const progress = decided
                ? (time - decision) / 100
                : time < 100
                  ? time / 100
                  : 1 - (time - sent) / 100;
              return (
                <Fragment key={name}>
                  <g color={color}>
                    <Server x={x} y={286} />
                    <text x={x} y="331">
                      {name}
                    </text>
                    <text className={styles.state} x={x} y="355">
                      {label}
                    </text>
                  </g>
                  {!done && progress >= 0 && progress <= 1 && (
                    <g
                      fill={
                        (decided ? abort : refused)
                          ? "var(--ink)"
                          : "var(--accent)"
                      }
                      style={{
                        offsetPath: `path("${track}")`,
                        offsetDistance: reduced ? "50%" : `${progress * 100}%`,
                        offsetAnchor: "0px 0px",
                        offsetRotate: "0deg",
                      }}
                    >
                      <circle r="15" opacity=".18" />
                      <circle r="8" stroke="var(--bg)" strokeWidth="2" />
                    </g>
                  )}
                </Fragment>
              );
            })}
          </svg>
        </div>
        <p className={styles.info} aria-live="polite">
          {describe()}
        </p>
      </div>
      <div className={styles.controls}>
        <div className={styles.row}>
          <h2>Try a checkout</h2>
          <button type="button" onClick={() => restart(defaults)}>
            ↺ Reset
          </button>
        </div>
        {(["delay", "limit"] as const).map((key) => (
          <div key={key}>
            <div className={styles.row}>
              <label htmlFor={key}>
                {key === "delay" ? "Billing check time" : "Vote deadline"}
              </label>
              <output htmlFor={key}>{params[key]} ms</output>
            </div>
            <input
              type="range"
              id={key}
              min={key === "delay" ? 0 : 250}
              max={key === "delay" ? 900 : 1250}
              step="50"
              value={params[key]}
              onChange={(event) =>
                restart({ ...params, [key]: event.target.valueAsNumber })
              }
            />
          </div>
        ))}
        <label className={styles.row}>
          Billing votes no
          <input
            type="checkbox"
            checked={no}
            onChange={(event) =>
              restart({ ...params, no: event.target.checked })
            }
          />
        </label>
        <small>
          Messages take 100 ms each way. Billing’s vote takes {delay + 200} ms
          to arrive, including the check. Set the deadline below that and press
          Play to see a timeout.
        </small>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.play}
            onClick={() => {
              if (done) setTime(0);
              setPlaying(done || !playing);
            }}
          >
            {done ? "Replay" : playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={step}>
            {done ? "Rewind" : "Step →"}
          </button>
        </div>
      </div>
    </div>
  );
}
