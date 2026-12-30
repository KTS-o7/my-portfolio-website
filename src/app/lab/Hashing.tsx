"use client";

import { useState } from "react";
import Guide from "./Guide";
import { Frame, Range } from "./Frame";
import { compare, ring } from "./models";
import s from "./lab.module.css";

const example = compare(3, 4, 1);
const changes = example.moved.filter(Boolean).length;
const steps = [
  {
    title: "Where does each profile go?",
    body: "Your app stores 120 profiles on three servers. Walk through the IDs in order, giving one to A, one to B, one to C, then repeat. Follow profile 4. It lives on B.",
    action: "Add server D",
  },
  {
    title: "One new server, a lot of copying",
    body: `The repeating pattern now has four letters. Profile 4 moves from B to A, even though neither server changed. Copying ${example.modulo} profiles takes time and uses network capacity.`,
    action: "Try a different rule",
  },
  {
    title: "Give each profile a spot on a circle",
    body: "Start over with three servers. A fixed rule called a hash places profiles and servers around a ring. From each profile, walk clockwise to the first server. Profile 95 reaches A.",
    action: "Put D on the ring",
  },
  {
    title: "Only one stretch changes hands",
    body: `D now comes before A for profile 95. Only the ${changes} profiles between B and D move. Everyone else still reaches the same server first. That’s consistent hashing.`,
    action: "Compare other server counts",
  },
];
const letter = (id: number) => String.fromCharCode(65 + id);

function Pattern({ added }: { added: boolean }) {
  return (
    <svg
      viewBox="0 0 430 275"
      role="img"
      aria-label={
        added
          ? "Profile 4 moves from B to A when the assignment pattern changes."
          : "The first twelve profiles repeat the pattern A, B, C."
      }
    >
      <text x="215" y="36">
        First 12 of 120 profiles
      </text>
      {Array.from({ length: 12 }, (_, i) => {
        const changed = added && i % 3 !== i % 4;
        return (
          <g
            key={i}
            transform={`translate(${55 + 64 * (i % 6)} ${85 + 84 * Math.floor(i / 6)})`}
          >
            <rect
              x="-29"
              y="-28"
              rx="5"
              width="58"
              height="72"
              fill={i === 4 ? "var(--wash)" : "var(--bg)"}
              stroke={i === 4 ? "var(--accent)" : "var(--line)"}
              strokeWidth={i === 4 ? 2 : 1}
            />
            <text
              y="-4"
              style={{ stroke: "none", fontSize: 17, fill: "var(--muted)" }}
            >
              #{i}
            </text>
            <text
              y="30"
              style={{
                stroke: "none",
                fontSize: 18,
                fill: changed ? "var(--accent)" : "var(--ink)",
              }}
            >
              {changed ? letter(i % 3) + "→" + letter(i % 4) : letter(i % 3)}
            </text>
          </g>
        );
      })}
      <text x="215" y="252" style={{ fontSize: 18 }}>
        {added
          ? `${example.modulo} move · ${120 - example.modulo} stay`
          : "40 profiles per server"}
      </text>
    </svg>
  );
}

function Ring({
  before,
  count,
  replicas,
  guide = false,
}: {
  before: number;
  count: number;
  replicas: number;
  guide?: boolean;
}) {
  const { moved, modulo } = compare(before, count, replicas);
  const total = moved.filter(Boolean).length;
  const focus = guide && count === 3;
  return (
    <>
      <circle cx="215" cy="148" r="109" fill="none" stroke="var(--line)" />
      {moved.map((changed, i) => (
        <path
          key={i}
          transform={`rotate(${(i + 0.5) * 3} 215 148)`}
          d={
            guide && i === 95
              ? "M215 68V36"
              : changed
                ? "M215 52v16"
                : "M215 52v10"
          }
          stroke={
            changed || (guide && i === 95) ? "var(--accent)" : "var(--muted)"
          }
          strokeWidth={changed ? 3.5 : 2}
        />
      ))}
      {guide && (
        <>
          <path
            d={
              focus
                ? "M90 113 A130 130 0 0 1 207 18 l-10 -6 m10 6 l-9 8"
                : "M90 113 A130 130 0 0 1 107 76 l-11 3 m11 -3 l1 11"
            }
            stroke="var(--accent)"
            fill="none"
            strokeWidth="2.5"
          />
          <text x="64" y="126" style={{ fill: "var(--accent)" }}>
            #95
          </text>
        </>
      )}
      {ring(count, replicas).map(({ position, owner }) => {
        const a = position * 2 * Math.PI;
        return (
          <g
            key={position}
            transform={`translate(${215 + 109 * Math.sin(a)} ${148 - 109 * Math.cos(a)})`}
          >
            <circle
              r={replicas === 1 ? 15 : 5}
              fill={owner >= before ? "var(--accent)" : "var(--ink)"}
            />
            {replicas === 1 && (
              <text
                y="6"
                style={{ fill: "var(--bg)", stroke: "none", fontSize: 17 }}
              >
                {letter(owner)}
              </text>
            )}
          </g>
        );
      })}
      <text x="215" y="146" style={{ fontSize: guide ? 24 : 32 }}>
        {guide ? `#95 → ${focus ? "A" : "D"}` : total}
      </text>
      <text x="215" y="172" style={{ fontSize: 16 }}>
        {focus ? "120 profiles" : guide ? total + " moved" : "profiles moved"}
      </text>
      <text x="215" y="298" style={{ fontSize: 17 }}>
        {focus
          ? "Each tick is one profile"
          : `Ring: ${total} moves · Repeating: ${modulo}`}
      </text>
    </>
  );
}

function Sandbox() {
  const [[before, count], set] = useState([3, 4]);
  const [replicas, replicate] = useState(1);
  return (
    <Frame
      title={before + " → " + count + " servers"}
      metric="120 profiles"
      reset={() => {
        set([3, 4]);
        replicate(1);
      }}
      diagram={
        <g transform="translate(25 0) scale(1 .96)">
          <Ring before={before} count={count} replicas={replicas} />
        </g>
      }
      info="Long orange ticks show profiles that moved. Compare the ring with the repeating pattern for the same change in server count."
    >
      <Range
        name="Positions per server"
        value={replicas}
        max={5}
        change={replicate}
      />
      <small>
        Each dot is a server position. Give each server several positions to
        spread its share around the ring. The comparison uses the same setting
        before and after the change.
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

export default function Hashing() {
  return (
    <Guide steps={steps}>
      {(index, sandbox) =>
        sandbox ? (
          <Sandbox />
        ) : index < 2 ? (
          <Pattern added={index === 1} />
        ) : (
          <svg
            viewBox="0 0 430 320"
            role="img"
            aria-label={
              index === 2
                ? "Clockwise from profile 95, the first server is A."
                : "Server D takes profiles 74 through 101 from A."
            }
          >
            <Ring before={3} count={index === 2 ? 3 : 4} replicas={1} guide />
          </svg>
        )
      }
    </Guide>
  );
}
