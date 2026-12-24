import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./WorkHead.module.css";

const sections = { projects: "Projects", experience: "Experience" };

export default function WorkHead({
  active,
  children,
}: {
  active: keyof typeof sections;
  children?: ReactNode;
}) {
  return (
    <div className={styles.heading}>
      <nav aria-label="Work" className={styles.switcher}>
        {Object.entries(sections).map(([key, label]) => (
          <Link
            key={key}
            href={"/" + key}
            aria-current={key === active ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <h1 id={active + "-heading"}>{sections[active]}</h1>
      {children}
    </div>
  );
}
