"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import type { Project } from "@/lib/portfolio";
import Cover from "./Cover";
import styles from "./projects.module.css";

export type Card = Pick<Project, "name" | "category" | "tech"> & {
  index: number;
  summary: string;
  problem?: string;
  result?: string;
  links: Project["links"] & { study?: string };
  href?: string;
};

function ProjectCard({ card }: { card: Card }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { index, name, category, links, href } = card;
  const number = String(index + 1).padStart(2, "0");
  const titleId = `project-${number}`;
  const content = (
    <>
      <Cover index={index} />
      <span className={styles.meta}>{number} &nbsp;/&nbsp; {href ? "Case study" : category}</span>
      <span className={styles.name}>{name}<span aria-hidden="true">{href ? "→" : "↗"}</span></span>
      <span className={styles.desc}>{card.summary}</span>
    </>
  );
  if (href) return <Link className={styles.card} href={href}>{content}</Link>;

  return (
    <>
      <button
        className={styles.card}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          if (!dialog.current) return;
          dialog.current.showModal();
          dialog.current.scrollTop = 0;
        }}
      >
        {content}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.body}>
          <button type="button" className={styles.close} aria-label="Close details" onClick={() => dialog.current?.close()}>
            ×
          </button>
          <div className={styles.eyebrow}>{number} / {category}</div>
          <h2 id={titleId}>{name}</h2>
          <div className={styles.meta}>{card.tech.join(" · ")}</div>
          <p>{card.problem}</p>
          <p>{card.result}</p>
          {links.study && <Link href={links.study}>Read case study →</Link>}
          {links.demo && <a href={links.demo} target="_blank" rel="noopener noreferrer">View on PyPI ↗</a>}
          {links.source && <a href={links.source} target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>}
          {links.paper && (
            <a href={links.paper} target="_blank" rel="noopener noreferrer">
              {links.paper.includes("ieeexplore") ? "Read on IEEE Xplore" : "View journal issue"} ↗
            </a>
          )}
        </div>
      </dialog>
    </>
  );
}

const filters = ["All", "Software", "Publication"] as const;
type Filter = (typeof filters)[number];

function selectFilter(filter: Filter) {
  const url = new URL(window.location.href);
  if (filter === "All") url.searchParams.delete("filter");
  else url.searchParams.set("filter", filter.toLowerCase());
  window.history.replaceState(null, "", url);
}

export function GalleryView({ cards, active = "All" }: { cards: Card[]; active?: Filter }) {
  const matching = (filter: Filter) => cards.filter((card) => filter === "All" || filter === card.category);

  return (
    <section className={styles.root} aria-labelledby="projects-heading">
      <div className={styles.top}>
        <div>
          <div className={styles.eyebrow}>Software &amp; research</div>
          <h1 id="projects-heading">Projects</h1>
        </div>
        <div className={styles.tabs} role="group" aria-label="Filter projects">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={active === filter} onClick={() => selectFilter(filter)}>
              {filter === "Publication" ? "Publications" : filter}
              <sup>{matching(filter).length}</sup>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.grid} aria-live="polite">
        {matching(active).map((card) => <ProjectCard key={card.name} card={card} />)}
      </div>
    </section>
  );
}

export default function Gallery({ cards }: { cards: Card[] }) {
  const query = useSearchParams().get("filter")?.toLowerCase();
  return <GalleryView cards={cards} active={filters.find((filter) => filter.toLowerCase() === query)} />;
}
