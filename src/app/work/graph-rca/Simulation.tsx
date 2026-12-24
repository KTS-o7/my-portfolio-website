"use client";

import { useState } from "react";
import styles from "./case.module.css";

// Fictional incident evidence.
const stages = [
  {
    name: 'Logs', tool: 'Raw events', title: 'Checkout starts timing out',
    copy: 'The gateway reports a 504. Seven seconds earlier, the orders service ran out of database connections. The parser extracts services, timestamps and errors from each line.',
    evidence: [
      ['14:02:06', 'orders · pool limit 40 → 4'],
      ['14:02:11', 'orders · connection wait expired'],
      ['14:02:18', 'gateway · POST /checkout 504']
    ]
  },
  {
    name: 'Graph', tool: 'MongoDB', title: 'Trace the timeout upstream',
    copy: 'The model links the events in a directed acyclic graph. Following the checkout request back through orders points to a pool configuration change. A nearby image warning belongs to a separate branch.',
    evidence: [
      ['Change', 'Orders pool capped at 4'],
      ['Effect', 'Requests queue for a connection'],
      ['Symptom', 'Checkout exceeds its deadline']
    ]
  },
  {
    name: 'Retrieval', tool: 'ChromaDB', title: 'Find the relevant runbook',
    copy: 'The graph narrows the search to connection waits in orders. ChromaDB uses its HNSW index to retrieve a pool saturation guide that explains how to distinguish a low limit from a slow database.',
    evidence: [
      ['Guide', 'DB-07 · Pool saturation'],
      ['Check', '4 of 4 connections busy'],
      ['Check', 'Query latency steady at 12 ms']
    ]
  },
  {
    name: 'Report', tool: 'Generated diagnosis', title: 'A pool limit set too low',
    copy: 'The likely cause is the drop from 40 connections to 4. Queries stayed fast, but requests queued until the gateway gave up. The report recommends restoring the previous limit and checking whether the queue clears.',
    evidence: [
      ['Cause', 'Orders pool limit reduced by 90%'],
      ['Action', 'Restore the previous configuration'],
      ['Verify', 'Watch pool waits and checkout 504s']
    ]
  }
];

const instruments = [
  [20, 10, 0].map((y) => (
    <g key={y} transform={`translate(0 ${y})`}>
      <path d="M12 31 48 12 84 31 48 50Z" fill="var(--panel)" />
      <path d="M29 29l21 -11M33 31l21 -11M37 33l21 -11M41 35l21 -11M45 37l11 -6" />
      <path d="M55 35l11 -6" className={styles.mark} />
    </g>
  )),
  <>
    <path d="M16 41 43 16 78 33 55 62 16 41 78 33M43 16 55 62" />
    <path className={styles.mark} d="M16 41 43 16 78 33" />
    {[[16, 41], [43, 16], [78, 33], [55, 62]].map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle r="9" fill="var(--panel)" />
        <circle r="3" fill={x === 43 ? "var(--accent)" : "currentColor"} />
      </g>
    ))}
  </>,
  <>
    <path d="M14 20v35a25 9 0 0 0 50 0V20" />
    <ellipse cx="39" cy="20" rx="25" ry="9" />
    {[26, 32, 38, 44, 50].map((y) => <path key={y} d={`M14 ${y}a25 9 0 0 0 50 0`} />)}
    <circle cx="61" cy="44" r="15" fill="var(--panel)" />
    <path className={styles.mark} d="M72 55l12 12M54 44h14m-7 -7v14" />
  </>,
  <>
    <path d="M22 15h38l12 12v43H22Z" strokeDasharray="2 3" />
    <path d="M28 9h38l12 12v43H28Z" fill="var(--panel)" />
    <path d="M66 9v12h12M37 21h15M37 30h32M37 36h25M37 42h32" />
    <path className={styles.mark} d="M37 54l4 4 8 -9M55 54h13" />
  </>,
];

export default function Simulation() {
  const [current, setCurrent] = useState(0);
  const stage = stages[current];
  const next = stages[current + 1];

  return (
    <section className={styles.demo} aria-label="Fictional checkout incident simulation">
      <div className={`${styles.row} ${styles.meta} ${styles.bar}`}>
        <span className={styles.tag}>Simulation</span>
        <span>INC–042 / Checkout timeout</span>
      </div>
      <div className={styles.path} role="group" aria-label="Select a pipeline stage">
        {stages.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            className={styles.step}
            aria-controls="gr-detail"
            aria-pressed={index === current}
            onClick={() => setCurrent(index)}
          >
            <svg viewBox="0 0 96 80" aria-hidden="true">{instruments[index]}</svg>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className={styles.detail} id="gr-detail" aria-live="polite" aria-atomic="true">
        <div>
          <p className={styles.eyebrow}>{stage.tool}</p>
          <h2>{stage.title}</h2>
          <p className={styles.body}>{stage.copy}</p>
        </div>
        <dl className={styles.data}>
          {stage.evidence.map(([label, value]) => (
            <div key={value}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>
      <div className={`${styles.row} ${styles.controls}`}>
        <span className={styles.meta}>Step 0{current + 1} / 0{stages.length}</span>
        <button type="button" aria-controls="gr-detail" onClick={() => setCurrent(next ? current + 1 : 0)}>
          {next ? `Next · ${next.name} →` : "↺ Restart trace"}
        </button>
      </div>
    </section>
  );
}
