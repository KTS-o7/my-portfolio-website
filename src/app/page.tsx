import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/app/components/site/JsonLd";
import Illustrations from "./components/site/Illustrations";
import { LocalTime, CopyEmail } from "./components/site/HomeActions";
import { buildJsonLd, getProfileData, getSiteUrl } from "@/lib/profile";
import { formatPostDate, getAllPosts } from "@/lib/blog";
import { experience } from "@/lib/portfolio";
import { SITE } from "@/lib/site";
import s from "./Home.module.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };
const selected = [
  [
    "ComplianceOS",
    "Automating regulatory review for financial institutions.",
    "Python · LangGraph · AWS",
    "/work/complianceos",
  ],
  [
    "graph-rca",
    "Tracing a production incident from raw logs to a root cause.",
    "Python · ChromaDB · MongoDB",
    "/work/graph-rca",
  ],
  [
    "permission-mongo",
    "Putting role-based access control in front of MongoDB.",
    "Go · MongoDB · Prometheus",
    "https://github.com/KTS-o7/permission-mongo",
  ],
];

function Arrow() {
  return (
    <svg className={s.icon} aria-hidden="true" viewBox="0 0 24 24">
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}
export default function Home() {
  const siteUrl = getSiteUrl();
  const posts = getAllPosts();
  return (
    <div className={s.home}>
      <JsonLd data={buildJsonLd(getProfileData(siteUrl), siteUrl)} />
      <div className={s.hero}>
        <div>
          <div className={s.loc}>
            <i className={s.dot} />
            Bengaluru, India <LocalTime />
          </div>
          <h1>
            Krishnatejaswi
            <br />
            Shenthar<em>.</em>
          </h1>
          <p className={s.intro}>
            I’m an <b>AI engineer</b> at{" "}
            <Link href="/experience/future-standard">Future Standard</Link>. I
            build memory systems that help AI agents pick up where they left
            off.
          </p>
          <div className={s.actions}>
            <a className={s.btn} href="#work">
              View work <span aria-hidden="true">↓</span>
            </a>
            <a className={s.text} href={SITE.resumeUrl}>
              Résumé <Arrow />
            </a>
          </div>
        </div>
        <Illustrations />
      </div>
      <section id="work">
        <div className={s.bar}>
          <h2>
            Selected work<sup>(03)</sup>
          </h2>
          <Link className={s.text} href="/projects">
            All projects <Arrow />
          </Link>
        </div>
        <div className={s.grid}>
          {selected.map(([name, description, tags, href], i) => (
            <Link className={s.project} href={href} key={name}>
              <div className={s.poster}>
                <div
                  style={{ backgroundImage: "url(/covers/" + name + ".svg)" }}
                />
                <small aria-hidden="true">/ 0{i + 1}</small>
              </div>
              <div className={s.between}>
                <h3>{name}</h3>
                <Arrow />
              </div>
              <p>{description}</p>
              <div className={s.tags}>{tags}</div>
            </Link>
          ))}
        </div>
      </section>
      <section id="writing">
        <div className={s.bar}>
          <h2>Writing</h2>
          <Link className={s.text} href="/blog">
            All articles <Arrow />
          </Link>
        </div>
        {posts.slice(0, 4).map((post) => (
          <Link
            className={s.row}
            key={post.section + "/" + post.slug}
            href={"/blog/" + post.section + "/" + post.slug}
          >
            <span className={s.date}>{formatPostDate(post.date)}</span>
            <h3>{post.title}</h3>
            <Arrow />
          </Link>
        ))}
      </section>
      <section className={s.bio} id="about">
        <h2>
          <Link href="/about">About me</Link>
        </h2>
        <div>
          <h3>
            I like the part of engineering where a promising demo meets real
            traffic.
          </h3>
          <p>
            At Future Standard, I design how agents store and recall information
            as they work through a task. Before that, I built ComplianceOS at
            OnFinance AI, where our AI workflows processed over a billion tokens
            a month. I write about the bugs and design decisions behind that
            kind of work.
          </p>
          {experience.map((entry) => (
            <Link
              className={s.row}
              key={entry.slug}
              href={"/experience/" + entry.slug}
            >
              {entry.company.name}
              <span>{entry.role}</span>
              <small>{entry.timeframe}</small>
            </Link>
          ))}
        </div>
      </section>
      <section className={s.contact} id="contact">
        <div className={s.loc}>
          <i className={s.dot} />
          Get in touch
        </div>
        <h2>
          <a href={"mailto:" + SITE.email}>
            {SITE.email} <Arrow />
          </a>
        </h2>
        <div className={s.actions}>
          <a className={s.btn} href={SITE.bookingUrl}>
            Book a call <Arrow />
          </a>
          <CopyEmail />
        </div>
      </section>
    </div>
  );
}
