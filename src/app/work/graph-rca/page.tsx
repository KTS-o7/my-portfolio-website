import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/portfolio";
import Simulation from "./Simulation";
import styles from "./case.module.css";

const description =
  "When a request fails, the last error rarely tells the whole story. graph-rca traces failures across services and pulls in runbook evidence to explain what went wrong.";

export const metadata = buildPageMetadata({
  title: "graph-rca — Root cause analysis from production logs",
  description,
  path: "/work/graph-rca",
  type: "article",
});

export default function GraphRcaPage() {
  const project = projects.find(({ name }) => name === "graph-rca");
  if (!project) notFound();

  return (
    <article className={styles.root}>
      <div className={`${styles.row} ${styles.meta}`}>
        <Link href="/projects">← All projects</Link>
        <a href={project.links.source} target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
      </div>
      <div className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>Case study / Developer tools</p>
          <h1>{project.name}</h1>
        </div>
        <p className={styles.lead}>{description}</p>
      </div>
      <Simulation />
      <section className={styles.note}>
        <div>
          <p className={styles.eyebrow}>Design decision</p>
          <h2>Why build a graph first?</h2>
        </div>
        <div className={styles.body}>
          <p>
            A timeout can appear in dozens of runbooks. Searching for that word alone gives the model
            little reason to choose one fix over another. The graph lets it follow dependencies first,
            then look up guidance for the services along that path.
          </p>
          <p>
            The project uses 200 annotated production incidents. Nine reproducible experiment scripts
            support evaluation, with three models judging report quality — Qwen3:32b, GPT-4o-mini and Llama-3.1-70B.
          </p>
        </div>
      </section>
      <div className={`${styles.row} ${styles.end} ${styles.meta}`}>
        <span>{project.tech.join(" · ")}</span>
        <Link href="/projects">All projects →</Link>
      </div>
    </article>
  );
}
