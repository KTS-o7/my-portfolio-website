"use client";

import { useState } from "react";
import styles from "./Reader.module.css";

export function CrashDiagram() {
  const [restored, setRestored] = useState(false);
  return (
    <figure className={styles.sim}>
      <div className={styles.diagram}>
        <div className={styles.signal}>
          <span>Fig. 01 &nbsp; / &nbsp; 2PC</span>
          <span>{restored ? "Decision delivered" : "Coordinator offline"}</span>
        </div>
        <svg viewBox="0 0 480 248" role="img" aria-label="Orders and Inventory voted yes. The coordinator logged COMMIT before crashing.">
          <path fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 5" d="M228 83L112 155M252 83L368 155" />
          <g key={String(restored)}>
            {["M112 155L228 83", "M368 155L252 83"].map((path) => (
              <circle key={path} className={styles.packet} r="5" style={{
                offsetPath: `path('${path}')`, animationDirection: restored ? "reverse" : "normal",
              }} />
            ))}
          </g>
          <g className={styles.node}>
            <path d="M156 38l27-15h141l-27 15zM297 38l27-15v46l-27 15z" />
            <rect x="156" y="38" width="141" height="46" />
            <path d="M304 41l13-7m-13 14l13-7m-13 14l13-7m-13 14l13-7m-13 14l13-7" />
          </g>
          <circle cx="171" cy="61" r="5" fill={restored ? "#47af76" : "var(--accent)"} />
          <text x="233" y="66">Coordinator</text>
          {["Orders", "Inventory"].map((name, i) => (
            <g key={name} transform={`translate(${256 * i} 0)`}>
              <g className={styles.node}>
                <path d="M64 151v43a48 15 0 0 0 96 0v-43" />
                <path d="M64 165a48 15 0 0 0 96 0M64 180a48 15 0 0 0 96 0" fill="none" />
                <ellipse cx="112" cy="151" rx="48" ry="15" />
              </g>
              <ellipse cx="112" cy="151" rx="30" ry="8" fill="var(--accent)" />
              <text x="112" y="233">{name}</text>
              <text x={i ? 88 : 136} y="104" fill="var(--accent)">{restored ? "COMMIT" : "YES"}</text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption>
        <span aria-live="polite">{restored ? "Both committed. Locks released." : "Both databases are waiting."}</span>
        <button onClick={() => setRestored(!restored)}>{restored ? "Replay crash" : "Restore coordinator"}</button>
      </figcaption>
    </figure>
  );
}

export function CommitExercises() {
  const [network, setNetwork] = useState(35);
  const [writes, setWrites] = useState(10);
  const [answer, setAnswer] = useState<string>();
  return (
    <section className={styles.exercises}>
      <h2 id="latency">What does waiting cost?</h2>
      <p>Suppose the coordinator sends requests in parallel and waits for acknowledgments in both phases. Give each round the same network time <i>R</i>. Let <i>W</i> be the total time spent on durable writes along the critical path.</p>
      <div className={styles.card}>
        <div className={styles.tag}>Interactive model</div>
        <div className={styles.formula}><i>T</i><sub>est</sub> = 2<i>R</i> + <i>W</i></div>
        <label>Network round trip · <b>{network} ms</b>
          <input type="range" min="1" max="200" value={network} onChange={(event) => setNetwork(event.target.valueAsNumber)} />
        </label>
        <label>Durable writes · <b>{writes} ms</b>
          <input type="range" min="0" max="80" value={writes} onChange={(event) => setWrites(event.target.valueAsNumber)} />
        </label>
        <div className={styles.signal}>Estimated total <output>{2 * network + writes} ms</output></div>
      </div>
      <p>This estimate assumes a healthy coordinator and excludes queueing and retries. If nobody can reach the coordinator or a participant that knows the decision, the wait has no fixed upper bound.</p>
      <div className={styles.card} id="quiz">
        <h3 className={styles.tag}>Check your understanding</h3>
        <p>Inventory voted yes to reserve the last seat. It hasn’t heard from the coordinator for a minute. Can it sell the seat to someone else?</p>
        {["Yes", "No"].map((choice) => (
          <button key={choice} aria-pressed={choice === answer} onClick={() => setAnswer(choice)}>{choice}</button>
        ))}
        <p aria-live="polite">{answer && (answer === "No"
          ? "Correct. Inventory must learn the outcome before it can release the seat."
          : "Try again. The order could already be committed.")}</p>
      </div>
    </section>
  );
}
