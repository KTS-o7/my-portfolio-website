"use client";

import { useState } from "react";
import styles from "./about.module.css";

type Chapter = {
  date: string;
  name: string;
  role: string;
  title: string;
  text: string;
  extra: string;
  tools?: string;
  paper?: string;
};

export default function Timeline({ chapters }: { chapters: Chapter[] }) {
  const [expanded, setExpanded] = useState(() => chapters.map((_, i) => i === 0));
  const allOpen = expanded.every(Boolean);
  return (
    <section aria-labelledby="ab-career">
      <div className={styles.head}>
        <h2 id="ab-career">My timeline</h2>
        <button
          className={styles.meta}
          type="button"
          onClick={() => setExpanded(chapters.map(() => !allOpen))}
        >
          {allOpen ? "Collapse all −" : "Expand all +"}
        </button>
      </div>
      {chapters.map((item, i) => (
        <details
          key={item.name}
          open={expanded[i]}
          onToggle={(event) => {
            const open = event.currentTarget.open;
            setExpanded((previous) =>
              previous[i] === open
                ? previous
                : previous.map((value, index) => (index === i ? open : value)),
            );
          }}
        >
          <summary>
            <span className={`${styles.date} ${styles.meta}`}>{item.date}</span>
            <span className={styles.company}>
              {item.name}
              <small>{item.role}</small>
            </span>
            <span className={styles.toggle} aria-hidden="true" />
          </summary>
          <div className={styles.story}>
            <strong>{item.title}</strong>
            <p>{item.text}</p>
            <p>{item.extra}</p>
            {item.paper ? (
              <a className={styles.link} href={item.paper} target="_blank" rel="noopener">
                Read the tripsheet paper ↗
              </a>
            ) : (
              <div className={styles.meta}>{item.tools}</div>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}
