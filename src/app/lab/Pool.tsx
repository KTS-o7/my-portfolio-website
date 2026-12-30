"use client";

import { useState } from "react";
import Guide from "./Guide";
import { Frame, Range } from "./Frame";
import { batch, initialPool } from "./models";
import s from "./lab.module.css";

const steps = [
  {
    title: "Four shoppers search at once",
    body: "Each product search borrows a connection to the database for one step. The app keeps four connections ready to reuse. Together they form a pool.",
    action: "Forget to return one",
  },
  {
    title: "One connection disappears",
    body: "All four searches finished, but the app only returned three connections. That’s a leak. When four more searches arrive, one has to wait.",
    action: "Leak one more connection",
  },
  {
    title: "The line gets longer",
    body: "Two connections still work. The waiting shopper gets one first, leaving just one for the four new searches. Three shoppers now have to wait.",
    action: "Run another four searches",
  },
  {
    title: "Two shoppers give up",
    body: "Another leak leaves just one connection for three waiting shoppers. Two hit the one-step waiting limit and time out. The database itself is still fast.",
    action: "Fix the leak and restart",
  },
  {
    title: "Same traffic, no waiting",
    body: "The app now returns every connection when it finishes a search. With a fresh pool, all four searches can start together again. Try sending more than four at once.",
    action: "Try free play",
  },
];

const full = batch(initialPool, 4, 4, false);
const firstLeak = batch(full, 4, 4, true);
const secondLeak = batch(firstLeak, 4, 4, true);
const examples = [
  full,
  firstLeak,
  secondLeak,
  batch(secondLeak, 4, 4, true),
  full,
];

function Connections({
  state,
  capacity,
}: {
  state: typeof initialPool;
  capacity: number;
}) {
  const { busy, leaked, queue, expired } = state;
  const free = capacity - busy - leaked;
  return (
    <>
      <text x="240" y="36" style={{ fontSize: 19 }}>
        Database connections
      </text>
      {Array.from({ length: capacity }, (_, i) => {
        const row = Math.floor(i / 8);
        const count = Math.min(8, capacity - row * 8);
        const x = 240 + ((i % 8) - (count - 1) / 2) * (count <= 4 ? 82 : 52);
        const y = capacity <= 8 ? 100 : 76 + row * 51;
        const lost = i < leaked;
        const used = !lost && i < busy + leaked;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect
              x="-21"
              y="-20"
              width="42"
              height="40"
              rx="6"
              fill={lost ? "var(--accent)" : used ? "var(--ink)" : "var(--bg)"}
              stroke={lost ? "var(--accent)" : "var(--ink)"}
              strokeWidth="2"
            />
            {lost && (
              <path
                d="M-8-8l16 16m0-16L-8 8"
                stroke="var(--bg)"
                strokeWidth="3"
              />
            )}
            {used && (
              <g stroke="var(--bg)" strokeWidth="2.5" fill="none">
                <circle cx="-3" cy="-3" r="7" />
                <path d="M2 2l8 8" />
              </g>
            )}
          </g>
        );
      })}
      <text x="240" y="177">
        {busy} searching · {leaked} leaked · {free} free
      </text>
      <path d="M28 195h424" stroke="var(--line)" />
      {Array.from({ length: queue }, (_, i) => (
        <g
          key={i}
          transform={`translate(${240 + (i - (queue - 1) / 2) * 21} 226)`}
          fill="var(--accent)"
        >
          <circle cy="-6" r="4" />
          <path d="M-7 9v-3a7 7 0 0 1 14 0v3z" />
        </g>
      ))}
      <text x="240" y={queue ? 270 : 244} style={{ fontSize: 19 }}>
        {queue} waiting · {expired} timed out
      </text>
    </>
  );
}

function Sandbox() {
  const [capacity, setCapacity] = useState(4);
  const [incoming, setIncoming] = useState(4);
  const [leak, setLeak] = useState(false);
  const [state, setState] = useState(initialPool);
  return (
    <Frame
      title={capacity + " connections"}
      metric={state.served + " completed"}
      step={() => setState(batch(state, capacity, incoming, leak))}
      reset={() => {
        setCapacity(4);
        setIncoming(4);
        setLeak(false);
        setState(initialPool);
      }}
      diagram={<Connections state={state} capacity={capacity} />}
      info={
        state.leaked === capacity
          ? "Every connection has leaked. Reset to start with a fresh pool."
          : state.leaked
            ? "Each × is a connection the app never returned. Turning off the leak prevents new losses. Reset to recover the missing connections."
            : state.queue
              ? "Waiting shoppers go first next step. Anyone still waiting after that times out."
              : "Each search holds a connection for one step. Turn on the leak and see how many steps it takes for shoppers to start waiting."
      }
    >
      <Range
        name="Pool size"
        value={capacity}
        max={16}
        change={(n) => {
          setCapacity(n);
          setState(initialPool);
        }}
      />
      <Range
        name="New searches per step"
        value={incoming}
        min={0}
        max={20}
        change={setIncoming}
      />
      <label className={s.row}>
        Leak one per batch
        <input
          type="checkbox"
          checked={leak}
          onChange={(e) => setLeak(e.target.checked)}
        />
      </label>
      <small>
        Step finishes active searches, then starts the next group. A leak loses
        one connection each time a group finishes. Resizing the pool starts
        over.
      </small>
    </Frame>
  );
}

export default function Pool() {
  return (
    <Guide steps={steps}>
      {(index, sandbox) =>
        sandbox ? (
          <Sandbox />
        ) : (
          <svg
            viewBox="0 0 480 300"
            role="img"
            aria-label={steps[index].title}
            className={s.diagram}
          >
            <Connections state={examples[index]} capacity={4} />
          </svg>
        )
      }
    </Guide>
  );
}
