"use client";
import { useEffect, useState, type ReactNode } from "react";
import {
  batch,
  compare,
  initialBreaker,
  initialPool,
  memory,
  request,
  ring,
} from "./models";
import type { Slug } from "./labs";
import s from "./lab.module.css";

function Range({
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

function Frame({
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
          <h2>Parameters</h2>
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

function Hashing() {
  const [[before, count], set] = useState([3, 4]);
  const [replicas, replicate] = useState(1);
  const { moved, modulo } = compare(before, count, replicas);
  const total = moved.filter(Boolean).length;
  const nodes = ring(count, replicas);
  return (
    <Frame
      title={before + " → " + count + " servers"}
      metric="120 keys"
      reset={() => {
        set([3, 4]);
        replicate(1);
      }}
      diagram={
        <>
          <circle cx="240" cy="143" r="105" fill="none" stroke="var(--line)" />
          {moved.map((changed, i) => (
            <path
              key={i}
              transform={`rotate(${(i + 0.5) * 3} 240 143)`}
              d="M240 48v12"
              stroke={changed ? "var(--accent)" : "var(--muted)"}
              strokeWidth={changed ? 4 : 2}
            />
          ))}
          {nodes.map(({ position, owner }) => {
            const a = position * 2 * Math.PI;
            return (
              <g
                key={position}
                transform={`translate(${240 + 112 * Math.sin(a)} ${143 - 112 * Math.cos(a)})`}
              >
                <circle
                  r={replicas === 1 ? 15 : 6}
                  fill={owner >= before ? "var(--accent)" : "var(--ink)"}
                />
                {replicas === 1 && (
                  <text y="5" style={{ fill: "var(--bg)", stroke: "none" }}>
                    {String.fromCharCode(65 + owner)}
                  </text>
                )}
              </g>
            );
          })}
          <text x="240" y="140" style={{ fontSize: 34 }}>
            {total}
          </text>
          <text x="240" y="165">
            keys moved
          </text>
          <text x="240" y="288">
            Modulo would move {modulo} / 120
          </text>
        </>
      }
      info="Orange ticks mark keys that changed owners. Each key belongs to the first server clockwise from its position."
    >
      <Range
        name="Positions per server"
        value={replicas}
        max={5}
        change={replicate}
      />
      <small>
        Compare the last two cluster sizes. Extra positions spread each server’s
        share around the ring.
      </small>
      <div className={s.actions}>
        <button disabled={count === 2} onClick={() => set([count, count - 1])}>
          − Remove
        </button>
        <button
          className={s.play}
          disabled={count === 8}
          onClick={() => set([count, count + 1])}
        >
          + Add server
        </button>
      </div>
    </Frame>
  );
}

function Breaker() {
  const [offline, fail] = useState(true);
  const [threshold, limit] = useState(3);
  const [cooldown, wait] = useState(4);
  const [state, set] = useState(initialBreaker);
  const phase = state.remaining
    ? "Open"
    : state.failures >= threshold
      ? "Half-open"
      : "Closed";
  const names = ["Closed", "Open", "Half-open"];
  return (
    <Frame
      title={phase}
      metric={state.blocked + " blocked"}
      step={() => set(request(state, offline, threshold, cooldown))}
      reset={() => {
        set(initialBreaker);
        limit(3);
        wait(4);
        fail(true);
      }}
      diagram={
        <>
          <path
            d="M100 130H380M380 130Q240 305 100 130"
            fill="none"
            stroke="var(--muted)"
            strokeDasharray="5 4"
          />
          {names.map((name, i) => (
            <g key={name} transform={`translate(${88 + i * 152} 130)`}>
              <circle
                r="58"
                stroke={phase === name ? "var(--accent)" : "var(--muted)"}
                strokeWidth={phase === name ? 4 : 1}
                fill={phase === name ? "var(--wash)" : "var(--bg)"}
              />
              <text y="5">{name}</text>
            </g>
          ))}
          <text x="240" y="40">
            Service {offline ? "offline" : "healthy"}
          </text>
          <text x="240" y="265">
            {state.event} · {state.failures} failures
          </text>
        </>
      }
      info={
        phase === "Open"
          ? `Skipping the next ${state.remaining} requests. Restore the service to let the next probe succeed.`
          : phase === "Half-open"
            ? "The next request is a probe. Success closes the breaker. Failure opens it again."
            : "Requests reach the service. Consecutive failures open the breaker."
      }
    >
      <Range
        name="Failure threshold"
        value={threshold}
        max={6}
        change={(n) => {
          limit(n);
          set(initialBreaker);
        }}
      />
      <Range
        name="Requests to skip"
        value={cooldown}
        max={10}
        change={(n) => {
          wait(n);
          set(initialBreaker);
        }}
      />
      <label className={s.row}>
        Service offline
        <input
          type="checkbox"
          checked={offline}
          onChange={() => fail(!offline)}
        />
      </label>
      <small>
        Each step sends one request. Moving a slider clears the history.
      </small>
    </Frame>
  );
}

function Pool() {
  const [capacity, size] = useState(8);
  const [incoming, rate] = useState(6);
  const [leak, toggle] = useState(false);
  const [state, set] = useState(initialPool);
  return (
    <Frame
      title={state.busy + state.leaked + " / " + capacity + " held"}
      metric={state.expired + " timed out"}
      step={() => set(batch(state, capacity, incoming, leak))}
      reset={() => {
        size(8);
        rate(6);
        toggle(false);
        set(initialPool);
      }}
      diagram={
        <>
          <text x="240" y="42">
            {state.busy} busy · {state.leaked} leaked ·{" "}
            {capacity - state.busy - state.leaked} free
          </text>
          {Array.from({ length: capacity }, (_, i) => (
            <g
              key={i}
              transform={`translate(${40 + (i % 8) * 51} ${76 + Math.floor(i / 8) * 58})`}
            >
              <rect
                width="40"
                height="44"
                rx="5"
                stroke="var(--ink)"
                fill={
                  i < state.leaked
                    ? "var(--accent)"
                    : i < state.leaked + state.busy
                      ? "var(--ink)"
                      : "var(--bg)"
                }
              />
              {i < state.leaked && (
                <path
                  d="M13 15l14 14m0-14L13 29"
                  stroke="var(--bg)"
                  strokeWidth="3"
                />
              )}
            </g>
          ))}
          <text x="240" y="223">
            {state.queue} waiting · {state.served} completed
          </text>
          {Array.from({ length: state.queue }, (_, i) => (
            <circle
              key={i}
              cx={240 + (i - (state.queue - 1) / 2) * 20}
              cy="257"
              r="6"
              fill="var(--accent)"
            />
          ))}
        </>
      }
      info={
        state.leaked
          ? "Crossed connections stay unavailable even after you stop the leak. Reset to reclaim them."
          : state.queue
            ? "Waiting requests get first priority next step. Any that still cannot connect time out."
            : "Each request holds a connection for one step. Raise traffic above capacity to build a queue."
      }
    >
      <Range
        name="Pool size"
        value={capacity}
        max={16}
        change={(n) => {
          size(n);
          set(initialPool);
        }}
      />
      <Range
        name="Arrivals per step"
        value={incoming}
        min={0}
        max={20}
        change={rate}
      />
      <label className={s.row}>
        Leak one per batch
        <input type="checkbox" checked={leak} onChange={() => toggle(!leak)} />
      </label>
      <small>
        Changing pool size starts a fresh pool. Traffic and leaks can change
        live.
      </small>
    </Frame>
  );
}

function Paging() {
  const [tick, seek] = useState(6);
  const [power, resize] = useState(3);
  const size = 2 ** power;
  const { pages, lengths } = memory(tick, size);
  const active = lengths.filter(Boolean).length;
  const used = lengths.reduce((a, b) => a + b, 0);
  const reserved = pages.filter((p) => p !== -1).length * size;
  function blocks(owners: number[], width: number, y: number) {
    const remaining = [...lengths];
    return owners.map((owner, i) => {
      const filled = owner < 0 ? 0 : Math.min(width, remaining[owner]);
      if (owner >= 0) remaining[owner] -= filled;
      return (
        <g key={i} transform={`translate(${32 + i * width * 3.25} ${y})`}>
          <rect
            width={width * 3.25 - 2}
            height="52"
            stroke="var(--muted)"
            fill={owner < 0 ? "var(--bg)" : "var(--line)"}
          />
          {filled > 0 && (
            <rect
              width={filled * 3.25 - 2}
              height="52"
              fill={owner % 2 ? "var(--accent)" : "var(--ink)"}
            />
          )}
          {owner >= 0 && (
            <text y="73" x={width * 1.625 - 1} style={{ fontSize: 12 }}>
              {String.fromCharCode(65 + owner)}
            </text>
          )}
        </g>
      );
    });
  }
  return (
    <Frame
      title={"Step " + tick + " / 13"}
      metric={active + " sequences"}
      end={tick === 13}
      step={() => seek(tick + 1)}
      reset={() => {
        seek(0);
        resize(3);
      }}
      diagram={
        <>
          <text x="240" y="40">
            Fixed · {active * 32} / 128 slots needed
          </text>
          {blocks(
            [
              ...lengths.flatMap((n, i) => (n ? [i] : [])),
              -1,
              -1,
              -1,
              -1,
            ].slice(0, 4),
            32,
            60,
          )}
          <text x="240" y="190">
            Paged · {reserved} / 128 slots reserved
          </text>
          {blocks(pages, size, 210)}
        </>
      }
      info={
        `${used} live tokens. Paging leaves ${reserved - used} reserved slots unused. ` +
        (active > 4
          ? "A fifth sequence cannot fit with fixed reservations."
          : "Finished sequences release their pages for reuse.")
      }
    >
      <label>
        Tokens per page
        <select value={power} onChange={(e) => resize(+e.target.value)}>
          {[2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {2 ** n}
            </option>
          ))}
        </select>
      </label>
      <Range
        name="Generation step"
        min={0}
        max={13}
        value={tick}
        change={seek}
      />
      <small>
        Each letter is a sequence growing by four tokens per step. Fixed
        allocation reserves 32 slots upfront. Paging adds blocks as needed. Gray
        marks unused reservations.
      </small>
    </Frame>
  );
}

export default function Experiment({
  id,
}: {
  id: Exclude<Slug, "two-phase-commit">;
}) {
  switch (id) {
    case "consistent-hashing":
      return <Hashing />;
    case "circuit-breaker":
      return <Breaker />;
    case "connection-pool":
      return <Pool />;
    case "paged-attention":
      return <Paging />;
  }
}
