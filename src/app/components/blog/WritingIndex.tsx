"use client";

import Link from "next/link";
import { useState } from "react";
import type { PostSummary } from "@/lib/blog";
import { matchPosts, postHref } from "./search";
import styles from "./Writing.module.css";

const initialLimit = 8;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export default function WritingIndex({ hubs, allPosts }: {
  hubs: { section: string; label: string }[];
  allPosts: PostSummary[];
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [limit, setLimit] = useState(initialLimit);
  const results = matchPosts(allPosts, query).filter((post) => !topic || post.section === topic);

  return (
    <section>
      <div className={styles.archiveTop}>
        <h2>All writing</h2>
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLimit(initialLimit);
          }}
          placeholder="Search articles"
          aria-label="Search blog posts"
        />
      </div>
      <div className={styles.filters}>
        {[{ section: "", label: "All" }, ...hubs].map(({ section, label }) => (
          <button key={section} aria-pressed={topic === section} onClick={() => {
            setTopic(section);
            setLimit(initialLimit);
          }}>{label}</button>
        ))}
        <span className={styles.eyebrow} role="status">{results.length} / {allPosts.length}</span>
      </div>
      {results.slice(0, limit).map((post) => (
        <Link key={postHref(post)} href={postHref(post)} className={styles.row}>
          {post.date === "undated" ? <span>Undated</span> : (
            <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
          )}
          <h3>{post.title}</h3>
          <span className={styles.eyebrow}>{post.sectionLabel}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ))}
      {!results.length && <p>No matching articles. Try a different title or topic.</p>}
      {results.length > limit && (
        <button className={styles.more} onClick={() => setLimit(limit + 10)}>Show more ↓</button>
      )}
      <nav className={styles.hubs} aria-label="Writing hubs and feed">
        {hubs.map(({ section, label }) => (
          <Link key={section} href={`/blog/${section}`}>{label} →</Link>
        ))}
        <a href="/blog/rss.xml">RSS ↗</a>
      </nav>
    </section>
  );
}
