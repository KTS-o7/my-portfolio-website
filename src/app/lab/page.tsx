import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/metadata";
import Simulation from "./Simulation";
import styles from "./lab.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Lab · Two-phase commit",
  description:
    "Explore two-phase commit in an interactive checkout simulation. Change vote delays, timeouts and Billing’s vote to see when three databases commit or roll back.",
  path: "/lab",
});

export default function LabPage() {
  return (
    <section className={styles.root}>
      <p className={styles.eyebrow}>Interactive lab &nbsp; / &nbsp; Distributed systems</p>
      <h1>Two-phase commit</h1>
      <p className={styles.lead}>
        One checkout, three databases. Can they all agree to save the order before time runs out?
      </p>
      <Simulation />
      <Link className={styles.link} href="/blog/systems/two-phase-commit">
        Read the article on two-phase commit ↗
      </Link>
    </section>
  );
}
