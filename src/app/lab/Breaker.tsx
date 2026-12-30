"use client";

import { useState } from "react";
import Guide from "./Guide";
import { Frame, Range } from "./Frame";
import { initialBreaker, request } from "./models";
import s from "./lab.module.css";

const steps = [
  {
    title: "A shopper pays for an order",
    body: "Checkout sends a payment request to the bank. A circuit breaker is a switch between them. It starts closed, so requests pass through.",
    action: "Take the bank offline",
  },
  {
    title: "Three shoppers have to wait",
    body: "Three payments in a row fail after a long wait. The breaker opens. It will stop the next few requests at checkout so those shoppers get an answer immediately.",
    action: "Try another payment",
  },
  {
    title: "The shopper gets a quick answer",
    body: "Checkout says “Try again later” without contacting the bank. The payment still fails, but the shopper skips the wait and the bank gets a break.",
    action: "Bring the bank back",
  },
  {
    title: "Is the bank back?",
    body: "The bank is online again, but checkout can’t know that yet. After four blocked payments the breaker becomes half-open. It lets one payment through as a test.",
    action: "Send one test payment",
  },
  {
    title: "Payments can flow again",
    body: "The test succeeded, so the breaker closed. A failed test would have opened it again. Try leaving the bank offline for the test in free play.",
    action: "Try free play",
  },
];

const paid = request(initialBreaker, false, 3, 4);
const outage = Array.from({ length: 3 }).reduce<typeof initialBreaker>(
  (state) => request(state, true, 3, 4),
  paid,
);
const blocked = request(outage, true, 3, 4);
const probe = Array.from({ length: 3 }).reduce<typeof initialBreaker>(
  (state) => request(state, false, 3, 4),
  blocked,
);
const examples = [paid, outage, blocked, probe, request(probe, false, 3, 4)];

function Route({
  state,
  offline,
  threshold,
}: {
  state: typeof initialBreaker;
  offline: boolean;
  threshold: number;
}) {
  const open = state.remaining > 0;
  const testing = !open && state.failures >= threshold;
  const phase = open ? "Open" : testing ? "Half-open" : "Closed";
  const next = open
    ? "Stop at checkout"
    : testing
      ? "Test the bank"
      : "Send to bank";
  const latest =
    state.event === "Rejected locally"
      ? "Try again later"
      : state.event === "Service failed"
        ? "Bank timed out"
        : state.event === "Success"
          ? "Paid"
          : "No attempts yet";
  return (
    <>
      <text x="240" y="38" style={{ fontSize: 19 }}>
        Next payment · {next}
      </text>
      <g
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        fill="var(--bg)"
      >
        <rect x="36" y="88" width="68" height="48" rx="6" />
        <path d="M36 102h68M46 123h14" />
        <path d="M370 99l36-20 36 20zM370 138h72m-65-32v25m19-25v25m20-25v25m19-25v25" />
        <path d="M115 113h81m-10-8 10 8-10 8" fill="none" />
        <path
          d="M282 113h76m-10-8 10 8-10 8"
          fill="none"
          stroke={open ? "var(--muted)" : "var(--ink)"}
          strokeDasharray={open || testing ? "5 5" : undefined}
        />
        <g fill="var(--accent)" stroke="var(--accent)">
          <path
            d={open ? "M214 113l46-38" : "M214 113h52"}
            strokeWidth="5"
            strokeDasharray={testing ? "7 5" : undefined}
          />
          <circle cx="214" cy="113" r="5" />
          <circle cx="266" cy="113" r="5" />
        </g>
      </g>
      <text x="70" y="168">
        Checkout
      </text>
      <text x="240" y="168">
        Breaker
      </text>
      <text x="240" y="191" style={{ fill: "var(--accent)" }}>
        {phase}
      </text>
      <text x="406" y="168">
        Bank
      </text>
      <text x="406" y="191">
        {offline ? "Offline" : "Online"}
      </text>
      <path d="M28 212h424" stroke="var(--line)" />
      <text x="240" y="244">
        Last payment · {latest}
      </text>
      <text x="240" y="273">
        {state.failures} consecutive failures · {state.blocked} blocked
      </text>
    </>
  );
}

function Sandbox() {
  const [offline, setOffline] = useState(true);
  const [threshold, setThreshold] = useState(3);
  const [cooldown, setCooldown] = useState(4);
  const [state, setState] = useState(initialBreaker);
  const testing = state.failures >= threshold && state.remaining === 0;
  return (
    <Frame
      title={state.remaining ? "Open" : testing ? "Half-open" : "Closed"}
      metric={state.blocked + " blocked"}
      diagram={<Route state={state} offline={offline} threshold={threshold} />}
      step={() => setState(request(state, offline, threshold, cooldown))}
      reset={() => {
        setState(initialBreaker);
        setThreshold(3);
        setCooldown(4);
        setOffline(true);
      }}
      info={
        state.remaining
          ? `Checkout will block ${state.remaining} more ${state.remaining === 1 ? "payment" : "payments"} before testing the bank. ${offline ? "Bring the bank online to make the test succeed." : "The bank is back. The breaker still has to test it."}`
          : testing
            ? "The next payment tests the bank. Success closes the switch. Failure opens it again."
            : offline
              ? `The bank is offline. ${threshold - state.failures} more ${threshold - state.failures === 1 ? "failure opens" : "failures open"} the breaker.`
              : "The bank is online. Take it offline to see how checkout handles failed payments."
      }
    >
      <Range
        name="Failures before opening"
        value={threshold}
        max={6}
        change={(n) => {
          setThreshold(n);
          setState(initialBreaker);
        }}
      />
      <Range
        name="Payments to block"
        value={cooldown}
        max={10}
        change={(n) => {
          setCooldown(n);
          setState(initialBreaker);
        }}
      />
      <label className={s.row}>
        Bank offline
        <input
          type="checkbox"
          checked={offline}
          onChange={(e) => setOffline(e.target.checked)}
        />
      </label>
      <small>
        Each step tries one payment. Here we count blocked payments to model the
        wait before a test. Moving a slider clears the history.
      </small>
    </Frame>
  );
}

export default function Breaker() {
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
            <Route
              state={examples[index]}
              offline={index === 1 || index === 2}
              threshold={3}
            />
          </svg>
        )
      }
    </Guide>
  );
}
