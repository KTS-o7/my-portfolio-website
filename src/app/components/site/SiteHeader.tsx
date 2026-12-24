"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { ThemeToggle } from "@/app/components/ui/ThemeToggle";
import { NAV, SITE, type HubLink } from "@/lib/site";
import styles from "./Shell.module.css";

export default function SiteHeader({ hubs }: { hubs: HubLink[] }) {
  const pathname = usePathname() ?? "/";
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const links = NAV.map(({ title, href, match }) => (
    <Link
      key={href}
      href={href}
      onClick={close}
      aria-current={
        match.some((p) => pathname === p || pathname.startsWith(p + "/"))
          ? "page"
          : undefined
      }
    >
      {title}
    </Link>
  ));

  return (
    <header className={styles.header} id="top">
      <Link className={styles.brand} href="/" aria-label={SITE.name + " home"}>
        <svg viewBox="0 0 38 36" fill="currentColor" aria-hidden="true">
          <path d="M1 2H9V34H1ZM12 2H18V14L28 2H38L24 18L38 34H28L18 22V34H12Z" />
        </svg>
        KTS
      </Link>
      <nav className={styles.nav} aria-label="Main">
        {links}
      </nav>
      <div className={styles.actions}>
        <ThemeToggle />
        <Link
          className={styles.contact}
          href={pathname === "/" ? "#contact" : "/contact"}
        >
          Get in touch <span aria-hidden="true">↗</span>
        </Link>
        <button
          className={styles.open}
          aria-haspopup="dialog"
          aria-label="Menu"
          onClick={() => menu.current?.showModal()}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M1 8h22M1 16h22" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>
      <dialog ref={menu} aria-label="Site menu" className={styles.menu}>
        <button onClick={close}>Close ×</button>
        <nav aria-label="Mobile">
          {links}
          <Link href="/experience" onClick={close}>
            Experience
          </Link>
          <Link href="/contact" onClick={close}>
            Contact
          </Link>
        </nav>
        <nav aria-label="Writing topics">
          {hubs.map((h) => (
            <Link key={h.href} href={h.href} onClick={close}>
              {h.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
