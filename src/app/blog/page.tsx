import type { Metadata } from "next";
import Link from "next/link";
import WritingIndex from "@/app/components/blog/WritingIndex";
import styles from "@/app/components/blog/Writing.module.css";
import { getAllPosts, getSectionLabel, getSections, toSummary } from "@/lib/blog";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Writing",
  description:
    "Writing on machine learning, distributed systems, infrastructure, security, and engineering notes.",
  path: "/blog",
});

function DatabaseLinks() {
  return (
    <figure aria-hidden="true">
      <svg viewBox="0 0 600 370" fill="none">
        {Array.from({ length: 25 }, (_, i) => {
          const y = i * 4 - 48;
          const edge = 184 + y;
          const middle = 184 - y * 2.7;
          const pulse = i % 6 === 0;
          return (
            <path
              key={i}
              d={`M105 ${edge} C231 ${edge} 228 ${middle} 300 ${middle} S369 ${edge} 495 ${edge}`}
              stroke={pulse ? "var(--accent)" : "currentColor"}
              strokeWidth={pulse ? 3 : 1.2}
              strokeDasharray={pulse ? "40 10" : undefined}
            />
          );
        })}
        {[94, 506].map((x) => (
          <g key={x} stroke="currentColor" strokeWidth="2">
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cx={x} cy={234 - i * 11} rx="54" ry="24"
                fill={i === 5 ? "var(--accent)" : "var(--panel)"} />
            ))}
          </g>
        ))}
        <path d="M284 168l32 32m0-32-32 32" stroke="var(--accent)" strokeWidth="5" />
      </svg>
    </figure>
  );
}

export default function BlogIndexPage() {
  const hubs = getSections().map((section) => ({
    section,
    label: getSectionLabel(section),
  }));

  return (
    <div className={styles.writing}>
      <section className={styles.issue}>
        <div>
          <div className={styles.eyebrow}>Featured essay &nbsp; / &nbsp; Distributed systems</div>
          <h1>When two-phase commit <em>gets stuck</em></h1>
          <p>Two databases voted yes. The coordinator went silent. Walk through the crash and see why neither database can finish the transaction.</p>
          <Link className={styles.read} href="/blog/systems/two-phase-commit">Read essay ↗</Link>
        </div>
        <DatabaseLinks />
      </section>
      <WritingIndex hubs={hubs} allPosts={getAllPosts().map(toSummary)} />
    </div>
  );
}
