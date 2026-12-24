import { getWork, projects, type Project } from "@/lib/portfolio";
export type Card = Pick<Project, "name" | "category" | "tech"> & {
  index: number;
  cover: string;
  tags?: string;
  summary: string;
  problem?: string;
  result?: string;
  links: Project["links"] & { study?: string };
  href?: string;
};

const features = [
  {
    work: "complianceos",
    cover: "ComplianceOS",
    tags: "Python · LangGraph · AWS",
    summary: "Automating regulatory review for financial institutions.",
    problem:
      "At OnFinance AI, I led the project from discovery through deployment. Compliance teams had to work through large volumes of regulatory text.",
    result:
      "I built the data layer, APIs and AWS infrastructure and used LangGraph and LiteLLM to coordinate the analysis. We estimated annual savings of over 1,500 hours internally. Savings varied by customer.",
  },
  {
    id: 1,
    cover: "graph-rca",
    tags: "Python · ChromaDB · MongoDB",
    summary: "Tracing a production incident from raw logs to a root cause.",
  },
  {
    id: 2,
    cover: "permission-mongo",
    tags: "Go · MongoDB · Prometheus",
    summary: "Putting role-based access control in front of MongoDB.",
    problem:
      "How much overhead does a permission check add to a database request? I designed this service for a target of 50,000 queries per second.",
    result:
      "It caches parsed policy expressions, routes requests without locks and batches audit writes. A Grafana dashboard shows how often the cache helps and how long requests take.",
  },
  {
    id: 3,
    displayName: "Better Bing Image Downloader",
    cover: "frames",
    summary:
      "Build image datasets from the command line and skip duplicate files.",
    problem:
      "Two download threads could update the same counter at once. In version 3.0.0 of BetterBingImageDownloader, I fixed that race and removed a timeout setting that affected every socket in the host application.",
    result:
      "The library writes files atomically and detects duplicates by comparing MD5 hashes. It has 41 automated tests and more than 18,000 downloads.",
  },
  {
    id: 4,
    cover: "branches",
    summary: "Flag complex C and C++ functions during code review.",
    problem:
      "A long function can follow a single path. A short one can branch in dozens of directions. I built a Clang plugin that walks the abstract syntax tree to measure cyclomatic complexity for each function.",
    result:
      "The plugin generates refactoring reports and lets teams enforce complexity thresholds in CI. The HPE LLVM team awarded it Best Project at the 2024 LLVM workshop.",
  },
  {
    id: 5,
    cover: "scans",
    summary:
      "How does filtering noise affect predictions from CT scans and X-rays?",
    problem:
      "Noise in chest images can affect how accurately a deep learning model classifies lung disease. We studied how the choice of noise filter changes the model’s predictions.",
    result:
      "We evaluated the effect of filtering on classification performance across CT and X-ray images. The study appeared in the Indonesian Journal of Electrical Engineering and Computer Science.",
  },
  {
    id: 6,
    cover: "script",
    summary: "Extract logistics records from handwritten trip sheets.",
    problem:
      "Handwritten trip sheets are difficult to transcribe reliably. We used EasyOCR to read the handwriting, then applied regular expressions to identify the fields in the resulting text.",
    result:
      "Combining recognition with this second pass improved extraction accuracy by 30%. The paper is available on IEEE Xplore.",
  },
];

export const cards = features.map<Card>((feature, index) => {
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
