import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/metadata";
import { labs } from "../labs";
import styles from "../lab.module.css";
import Hashing from "../Hashing";
import Paging from "../Paging";
import Checkout from "../Checkout";
import Breaker from "../Breaker";
import Pool from "../Pool";

const experiments = {
  "consistent-hashing": Hashing,
  "circuit-breaker": Breaker,
  "connection-pool": Pool,
  "paged-attention": Paging,
  "two-phase-commit": Checkout,
};

export const dynamicParams = false;
export const generateStaticParams = () => labs.map(([slug]) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
async function getLab({ params }: Props) {
  const { slug } = await params;
  return labs.find(([id]) => id === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const [id, title, description] = await getLab(props);
  return buildPageMetadata({
    title: "Lab · " + title,
    description,
    path: "/lab/" + id,
  });
}

export default async function LabPage(props: Props) {
  const [id, title, description, article] = await getLab(props);
  const Experiment = experiments[id];
  return (
    <section className={styles.root}>
      <Link className={styles.back} href="/lab">
        ← All labs
      </Link>
      <h1>{title}</h1>
      <p className={styles.lead}>{description}</p>
      <Experiment key={id} />
      <Link className={styles.link} href={"/blog/" + article}>
        Read the article on {title} ↗
      </Link>
    </section>
  );
}
