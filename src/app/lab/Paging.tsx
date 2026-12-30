"use client";

import { useState } from "react";
import Guide from "./Guide";
import { Frame, Range } from "./Frame";
import { memory } from "./models";

const steps = [
  {
    title: "Four chats share one GPU",
    body: "A chatbot remembers pieces of text called tokens so it can write the next word. Our GPU has 128 memory slots for that history. Each chat reserves 32 slots, even if it only needs a few.",
    action: "Start a fifth chat",
  },
  {
    title: "Chat F has to wait",
    body: "The first four chats now use 64 slots. The other 64 sit empty, but those chats have already claimed them. F only needs four slots to get started.",
    action: "Allocate smaller blocks",
  },
  {
    title: "Now all five fit",
    body: "Give each chat a block of eight slots, called a page, whenever it needs more room. A chat’s pages can sit anywhere. PagedAttention keeps track of which pages belong to each chat.",
    action: "Finish chat A",
  },
  {
    title: "Chat E takes A’s old space",
    body: "A finishes and releases its three pages. E uses the first one immediately. The other two are free for any chat. Nobody needs to move their existing history.",
    action: "Try other page sizes",
  },
];

const letter = (owner: number) => String.fromCharCode(65 + owner);

function Layout({
  tick,
  size,
  fixed,
  top,
}: {
  tick: number;
  size: number;
  fixed: boolean;
  top: number;
}) {
  const { pages, lengths } = memory(tick, size);
  const chats = lengths.flatMap((n, i) => (n ? [i] : []));
  const owners = fixed ? [...chats, -1, -1, -1, -1].slice(0, 4) : pages;
  const width = fixed ? 32 : size;
  const reserved = owners.filter((i) => i >= 0).length * width;
  const waiting = fixed ? chats.slice(4) : [];
  const remaining = [...lengths];
  const used = lengths.reduce(
    (sum, n, i) => sum + (waiting.includes(i) ? 0 : n),
    0,
  );
  return (
    <g transform={`translate(0 ${top})`}>
      <text x="240" y="20" style={{ fontSize: 18 }}>
        {fixed ? "Fixed reservations" : `Pages of ${size}`} ·{" "}
        {waiting.length
          ? letter(waiting[0]) + " waits"
          : chats.length + " running"}
      </text>
      {owners.map((owner, i) => {
        const filled = owner < 0 ? 0 : Math.min(width, remaining[owner]);
        if (owner >= 0) remaining[owner] -= filled;
        return (
          <g key={i} transform={`translate(${16 + i * width * 3.5} 35)`}>
            <rect
              width={width * 3.5 - 2}
              height="32"
              stroke="var(--muted)"
              strokeDasharray={owner < 0 ? "3 3" : undefined}
              fill={owner < 0 ? "var(--bg)" : "var(--line)"}
            />
            {filled > 0 && (
              <rect
                width={filled * 3.5 - 2}
                height="32"
                fill={owner === 5 ? "var(--accent)" : "var(--ink)"}
              />
            )}
            {owner >= 0 && (
              <text
                y="51"
                x={width * 1.75 - 1}
                style={{ fontSize: size === 4 && !fixed ? 12 : 17 }}
              >
                {letter(owner)}
              </text>
            )}
          </g>
        );
      })}
      <text x="240" y="113" style={{ fontSize: 17 }}>
        {used} used · {reserved - used} held empty · {128 - reserved} free
      </text>
    </g>
  );
}

function Lesson({ index }: { index: number }) {
  const tick = [5, 6, 6, 7][index];
  const fixed = index < 2;
  return (
    <svg viewBox="0 0 480 310" role="img" aria-label={steps[index].title}>
      <text x="240" y="38" style={{ fontSize: 19 }}>
        GPU memory · 128 slots
      </text>
      <Layout tick={tick} size={8} fixed={fixed} top={74} />
      <text x="240" y="234" style={{ fontSize: 18, fill: "var(--accent)" }}>
        {
          [
            "C finished · A, B, D and E are writing",
            "F needs 4 slots · 0 free",
            "F gets a page · 48 slots still free",
            "First page: A → E",
          ][index]
        }
      </text>
      <text x="240" y="279" style={{ fontSize: 16 }}>
        Gray = held empty · Dashed = free
      </text>
    </svg>
  );
}

function Sandbox() {
  const [tick, seek] = useState(6);
  const [size, resize] = useState(8);
  const { lengths } = memory(tick, size);
  const active = lengths.filter(Boolean).length;
  return (
    <Frame
      title={"Step " + tick + " / 13"}
      metric={active + " chats"}
      end={tick === 13}
      step={() => seek(tick + 1)}
      reset={() => {
        seek(0);
        resize(8);
      }}
      diagram={
        <>
          <Layout tick={tick} size={size} fixed top={22} />
          <Layout tick={tick} size={size} fixed={false} top={166} />
        </>
      }
      info={
        active > 4
          ? "F waits with fixed reservations. Try larger pages and watch how much space stays empty."
          : "Each letter is a chat. Gray slots are held empty. Dashed slots are free for anyone."
      }
    >
      <label>
        Tokens per page
        <select value={size} onChange={(e) => resize(+e.target.value)}>
          {[4, 8, 16].map((n) => (
            <option key={n}>{n}</option>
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
        Compare the same chats at each step. Each active chat adds four tokens
        until it finishes. A fixed reservation takes 32 slots per chat.
      </small>
    </Frame>
  );
}

export default function Paging() {
  return (
    <Guide steps={steps}>
      {(index, sandbox) => (sandbox ? <Sandbox /> : <Lesson index={index} />)}
    </Guide>
  );
}
