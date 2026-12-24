import type { Metadata } from "next";
import { Suspense } from "react";
import Gallery, { GalleryView, type Card } from "./Gallery";
import { getWork, projects } from "@/lib/portfolio";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects & publications",
  description:
    "Projects and publications by Krishnatejaswi Shenthar: graph-rca, permission-mongo, BetterBingImageDownloader, a Clang complexity plugin, and papers in IJEECS and IEEE Xplore.",
  path: "/projects",
});

const features = [
  {
    id: 1,
    summary: "Trace a production failure from raw logs to the incident that started it.",
  },
  {
    id: 2,
    summary: "Check roles and permissions on the way to MongoDB.",
    problem: "How much overhead does a permission check add to a database request? I designed this service for a target of 50,000 queries per second.",
    result: "It caches parsed policy expressions, routes requests without locks and batches audit writes. A Grafana dashboard shows how often the cache helps and how long requests take.",
  },
  {
    work: "complianceos",
    summary: "Help financial institutions review regulatory documents faster.",
    problem: "At OnFinance AI, I led the project from discovery through deployment. Compliance teams had to work through large volumes of regulatory text.",
    result: "I built the data layer, APIs and AWS infrastructure and used LangGraph and LiteLLM to coordinate the analysis. We estimated annual savings of over 1,500 hours internally. Savings varied by customer.",
  },
  {
    id: 3,
    displayName: "Better Bing Image Downloader",
    summary: "Build image datasets from the command line and skip duplicate files.",
    problem: "Two download threads could update the same counter at once. In version 3.0.0 of BetterBingImageDownloader, I fixed that race and removed a timeout setting that affected every socket in the host application.",
    result: "The library writes files atomically and detects duplicates by comparing MD5 hashes. It has 41 automated tests and more than 18,000 downloads.",
  },
  {
    id: 4,
    summary: "Flag complex C and C++ functions during code review.",
    problem: "A long function can follow a single path. A short one can branch in dozens of directions. I built a Clang plugin that walks the abstract syntax tree to measure cyclomatic complexity for each function.",
    result: "The plugin generates refactoring reports and lets teams enforce complexity thresholds in CI. The HPE LLVM team awarded it Best Project at the 2024 LLVM workshop.",
  },
  {
    id: 5,
    summary: "How does filtering noise affect predictions from CT scans and X-rays?",
    problem: "Noise in chest images can affect how accurately a deep learning model classifies lung disease. We studied how the choice of noise filter changes the model’s predictions.",
    result: "We evaluated the effect of filtering on classification performance across CT and X-ray images. The study appeared in the Indonesian Journal of Electrical Engineering and Computer Science.",
  },
  {
    id: 6,
    summary: "Extract logistics records from handwritten trip sheets.",
    problem: "Handwritten trip sheets are difficult to transcribe reliably. We used EasyOCR to read the handwriting, then applied regular expressions to identify the fields in the resulting text.",
    result: "Combining recognition with this second pass improved extraction accuracy by 30%. The paper is available on IEEE Xplore.",
  },
];

export default function ProjectsPage() {
  const cards = features.map<Card>((feature, index) => {
    const shared = { ...feature, index };
    if (feature.work) {
      const work = getWork(feature.work)!;
      return {
        ...shared,
        name: work.title,
        category: "Software",
        tech: work.stack,
        links: { study: `/work/${work.slug}` },
      };
    }
    const project = projects.find(({ id }) => id === feature.id)!;
    return {
      ...shared,
      name: feature.displayName ?? project.name,
      category: project.category,
      tech: project.tech,
      links: project.links,
      href: project.name === "graph-rca" ? "/work/graph-rca" : undefined,
    };
  });

  return (
    <Suspense fallback={<GalleryView cards={cards} />}>
      <Gallery cards={cards} />
    </Suspense>
  );
}
