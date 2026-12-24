import Link from "next/link";
import { SITE, type HubLink } from "@/lib/site";
import styles from "./Shell.module.css";

export default function SiteFooter({ hubs }: { hubs: HubLink[] }) {
  return (
    <footer className={styles.footer}>
      <nav aria-label="Elsewhere">
        <a href={SITE.github}>GitHub</a>
        <a href={SITE.linkedin}>LinkedIn</a>
        <a href={SITE.resumeUrl}>Résumé</a>
        <Link href="/experience">Experience</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <a href="#top">Back to top ↑</a>
      <nav className={styles.topics} aria-label="Writing topics">
        {hubs.map((h) => (
          <Link key={h.href} href={h.href}>
            {h.label}
          </Link>
        ))}
        <a href="/blog/rss.xml">RSS</a>
        {SITE.twitter && <a href={SITE.twitter}>X</a>}
      </nav>
    </footer>
  );
}
