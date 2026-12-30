import Link from "next/link";
import { buildPageMetadata } from "@/lib/metadata";
import { labs, type Slug } from "./labs";
import s from "./lab.module.css";

const description =
  "Pick a question. Walk through it one decision at a time, then try your own settings.";
export const metadata = buildPageMetadata({
  title: "Lab",
  description,
  path: "/lab",
});

function Sketch({ id }: { id: Slug }) {
  return (
    <svg
      viewBox="0 0 180 100"
      aria-hidden="true"
      fill="var(--panel)"
      stroke="var(--ink)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === "consistent-hashing" && (
        <>
          <ellipse cx="90" cy="50" rx="60" ry="32" strokeDasharray="5 4" />
          {[
            [30, 50],
            [90, 18],
            [150, 50],
            [90, 82],
          ].map(([x, y]) => (
            <rect key={x + y} x={x - 8} y={y - 8} width="16" height="16" />
          ))}
          <path d="M60 50h60m-9-8 9 8-9 8" />
          <circle className={s.pulse} cx="132" cy="27" r="7" />
        </>
      )}
      {id === "circuit-breaker" && (
        <>
          <path d="M14 65h47l48-42m10 42h47" />
          <circle cx="61" cy="65" r="7" />
          <circle cx="119" cy="65" r="7" />
          <path className={s.pulse} d="M130 12l-13 20h9l-4 13 16-20h-10z" />
        </>
      )}
      {id === "connection-pool" && (
        <>
          {[27, 50, 73].map((y) => (
            <g key={y}>
              <path d={`M20 ${y}H135`} />
              {[32, 55, 78].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy={y}
                  r="6"
                  className={x === 78 ? s.pulse : undefined}
                />
              ))}
            </g>
          ))}
          <path d="M112 25v50c0 13 46 13 46 0V25M112 50c0 13 46 13 46 0" />
          <ellipse cx="135" cy="25" rx="23" ry="10" />
        </>
      )}
      {id === "paged-attention" &&
        Array.from({ length: 18 }, (_, i) => (
          <rect
            key={i}
            x={26 + (i % 6) * 22}
            y={18 + Math.floor(i / 6) * 22}
            width="18"
            height="18"
            className={[1, 2, 9, 13].includes(i) ? s.pulse : undefined}
          />
        ))}
      {id === "two-phase-commit" && (
        <>
          <path d="M90 25v23H34v25m56-25h56v25M90 48v25" />
          <circle className={s.pulse} cx="90" cy="23" r="11" />
          {[34, 90, 146].map((x) => (
            <path key={x} d={`M${x - 15} 64h30v20h-30z m0 10h30`} />
          ))}
        </>
      )}
    </svg>
  );
}

export default function LabPage() {
  return (
    <section className={s.root}>
      <h1>Lab</h1>
      <p className={s.lead}>{description}</p>
      <div className={s.list}>
        {labs.map(([id, title, lead], i) => (
          <Link key={id} href={"/lab/" + id}>
            <span className={s.code}>0{i + 1}</span>
            <div className={s.map}>
              <Sketch id={id} />
            </div>
            <div>
              <h2>{title}</h2>
              <p>{lead}</p>
            </div>
            <span aria-hidden>↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
