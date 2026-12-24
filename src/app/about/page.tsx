import type { Metadata } from "next";
import Link from "next/link";
import aboutData from "@/data/about.json";
import contact from "@/data/contact.json";
import { buildPageMetadata } from "@/lib/metadata";
import Timeline from "./Timeline";
import styles from "./about.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "AI engineer building production agent systems, memory architectures, backend APIs, and evaluation pipelines at Future Standard.",
  path: "/about",
  type: "profile",
});

const education = aboutData.education[0];
const linkedin = contact.socialMedia.find((item) => item.platform === "linkedin")?.url;
const chapters = [
  {
    date: "Jun 2026 – Present",
    name: "Future Standard",
    role: "Analyst — AI & Agent Systems",
    title: "Giving agents a memory",
    text: "I design how agents store and recall operational context as they move through a workflow. That memory helps them support decisions and monitor execution across multiple steps.",
    extra:
      "I build the orchestration and backend APIs, evaluate the agents, and deploy them to production.",
    tools: "LangGraph · LiteLLM · Python · FastAPI",
  },
  {
    date: "Jun 2025 – May 2026",
    name: "OnFinance AI",
    role: "AI and Fullstack Engineer",
    title: "1,500+ hours saved each year",
    text: "I built ComplianceOS from the database through the AI pipelines. The workflows processed over a billion tokens of regulatory data each month and linked answers to specific clauses in financial regulations.",
    extra:
      "One production incident came down to a document parser holding an entire rasterized file in memory. Processing it in batches cut peak memory use by 93%. I verified and shipped the fix that day.",
    tools: "Python · MongoDB · LangGraph · LiteLLM · AWS",
  },
  {
    date: "Jan 2025 – Jul 2025",
    name: "RingCentral",
    role: "SDE Intern",
    title: "From two seconds to under half a second",
    text: "I moved the Porting Script Generator from Angular 1.x to React and Redux. I added performance checks to the deployment pipeline to catch regressions in load time.",
    extra: "The new implementation reached 95% test coverage with React Testing Library.",
    tools: "React · Redux · TypeScript · React Testing Library",
  },
  {
    date: education.period,
    name: education.institution.split(",")[0],
    role: education.degree,
    title: "Bangalore · GPA " + education.gpa,
    text: "My research included reading handwritten tripsheets with EasyOCR and regular expressions, and studying how noise filters affect deep learning models for lung classification.",
    extra:
      "I earned NPTEL Gold in Data Science for Engineers (top 1%) and Soft Computing (top 5%).",
    paper: "https://ieeexplore.ieee.org/document/10170030",
  },
];

export default function AboutPage() {
  return (
    <article className={styles.root}>
      <div className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>About me &nbsp; / &nbsp; {aboutData.location}</p>
          <h1>
            I build AI agents
            <br />
            that <em>remember.</em>
          </h1>
          <p className={styles.lead}>
            I’m an AI engineer at Future Standard. I design memory systems that let agents recall
            what happened earlier in a workflow and use it to decide what to do next.
          </p>
          <div className={styles.actions}>
            <Link className={styles.btn} href="/projects">
              View projects ↗
            </Link>
            <a className={styles.link} href={contact.resumeUrl} target="_blank" rel="noopener">
              Résumé ↗
            </a>
          </div>
        </div>
        <figure>
          <svg viewBox="0 0 480 390" aria-hidden="true">
            <defs>
              <pattern
                id="ab-hatch"
                patternUnits="userSpaceOnUse"
                width="5"
                height="5"
                opacity=".12"
              >
                <path d="M0 0V5" stroke="currentColor" strokeWidth="2" />
              </pattern>
            </defs>
            <path
              d="M52 30V350 M428 30V350 M240 0V384"
              stroke="currentColor"
              strokeDasharray="4 5"
              opacity=".4"
            />
            <path
              d="M15 22h16m-8 -8v16M449 22h16m-8 -8v16M15 360h16m-8 -8v16M449 360h16m-8 -8v16"
              stroke="currentColor"
            />
            <g className={styles.stack}>
              <Layers />
            </g>
          </svg>
          <figcaption className={styles.meta}>
            <span>Fig. 01 &nbsp; / &nbsp; Agent memory</span>
            <span>Store → Recall</span>
          </figcaption>
        </figure>
      </div>
      <Timeline chapters={chapters} />
      <div className={styles.end}>
        <div className={styles.eyebrow}>How I work</div>
        <blockquote>{aboutData.lead}</blockquote>
        <div className={styles.actions}>
          <a className={styles.btn} href={"mailto:" + contact.email}>
            {contact.email} ↗
          </a>
          <a className={styles.link} href={linkedin} target="_blank" rel="noopener">
            LinkedIn ↗
          </a>
        </div>
      </div>
    </article>
  );
}

function Layers() {
  return [0, 1, 2].map((layer) => (
    <g key={layer} transform={`translate(240 ${260 - layer * 74})`}>
      <g className={styles.sheet}>
        <path d="M-188 0v9L0 103 188 9V0" fill={layer === 1 ? "var(--accent)" : "currentColor"} />
        <g transform="matrix(.94 .47 -.94 .47 0 0)" stroke="currentColor" strokeWidth="1.65">
          <rect x="-100" y="-100" width="200" height="200" fill="var(--bg)" />
          <rect x="-96" y="-96" width="192" height="192" fill="url(#ab-hatch)" stroke="none" />
          <g fill="none">
            {layer === 2 && (
              <>
                <rect x="-42" y="-42" width="84" height="84" rx="8" fill="var(--accent)" />
                {Array.from({ length: 6 }, (_, i) => (
                  <circle key={i} r={5 + i * 5} stroke="var(--bg)" />
                ))}
              </>
            )}
            {layer === 1
              ? Array.from({ length: 81 }, (_, i) => {
                  const x = i % 9,
                    y = Math.floor(i / 9);
                  return (
                    <rect
                      key={i}
                      x={x * 20 - 87}
                      y={y * 20 - 87}
                      width="14"
                      height="14"
                      rx="2"
                      fill={(x * 5 + y * 3) % 7 < 2 ? "var(--accent)" : "currentColor"}
                      opacity={(((i * 17) % 9) + 2) / 11}
                    />
                  );
                })
              : [0, 90, 180, 270].map((angle) => (
                  <g key={angle} transform={`rotate(${angle})`}>
                    {Array.from({ length: 7 }, (_, i) => (
                      <g key={i}>
                        <path d={`M${i * 12 - 36} -40 v-13 l${i * 9 - 27} -18 v-17`} />
                        <circle cx={i * 21 - 63} cy="-88" r="3" fill="currentColor" />
                      </g>
                    ))}
                  </g>
                ))}
          </g>
        </g>
      </g>
    </g>
  ));
}
