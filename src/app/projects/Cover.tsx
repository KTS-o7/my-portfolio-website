import type { Card } from "./cards";
import s from "./Cover.module.css";

export default function Cover({ card }: { card: Card }) {
  const { cover, index, name, summary, tags, tech, category } = card;
  return (
    <>
      <span className={s.poster} aria-hidden="true">
        <span style={{ backgroundImage: "url(/covers/" + cover + ".svg)" }} />
        <small
          className={
            ["permission-mongo", "frames", "script"].includes(cover)
              ? s.dark
              : undefined
          }
        >
          / {String(index + 1).padStart(2, "0")}
        </small>
      </span>
      <span className={s.title}>
        {name}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 19 19 5M5 5h14v14" />
        </svg>
      </span>
      <span className={s.summary}>{summary}</span>
      <span className={s.tags}>
        {category === "Publication" && "Publication · "}
        {tags ?? tech.join(" · ")}
      </span>
    </>
  );
}
