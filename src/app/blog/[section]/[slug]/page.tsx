import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/app/components/site/Breadcrumb";
import JsonLd from "@/app/components/site/JsonLd";
import CodeCopyEnhancer from "@/app/components/CodeCopyEnhancer";
import WhiteboardEnhancer from "@/app/components/WhiteboardEnhancer";
import Contents from "@/app/components/blog/Contents";
import { CrashDiagram, CommitExercises } from "@/app/components/blog/TwoPhaseCommit";
import styles from "@/app/components/blog/Reader.module.css";
import CopyLinkButton from "@/app/components/blog/CopyLinkButton";
import {
  formatHumanDate,
  formatPostDate,
  getAllPosts,
  getPost,
  getPostsBySection,
  getRelatedPosts,
  getSectionLabel,
} from "@/lib/blog";
import { getSiteUrl } from "@/lib/profile";
import { breadcrumbSchema, personSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import "katex/dist/katex.min.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    section: post.section,
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  const post = await getPost(section, slug);
  if (!post) return {};

  const title = post.title;
  const description =
    post.description || `${post.title} — a post on the blog.`;
  const path = `/blog/${post.section}/${post.slug}`;
  const siteUrl = getSiteUrl();

  return {
    title,
    description,
    keywords: post.tags.length ? post.tags : undefined,
    alternates: { canonical: path },
    authors: [{ name: SITE.name, url: `${siteUrl}/about` }],
    openGraph: {
      title,
      description,
      url: `${siteUrl}${path}`,
      type: "article",
      publishedTime: post.date ?? undefined,
      modifiedTime: post.lastmod ?? post.date ?? undefined,
      section: getSectionLabel(post.section),
      authors: [`${siteUrl}/about`],
      tags: post.tags.length ? post.tags : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

// "Raft: Consensus for the Rest of Us" → "Raft" for the breadcrumb.
const shortTitle = (title: string) => title.split(":")[0].trim();

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const post = await getPost(section, slug);
  if (!post) notFound();

  const label = getSectionLabel(post.section);
  const siteUrl = getSiteUrl();
  const hubUrl = `${siteUrl}/blog/${post.section}`;
  const postUrl = `${hubUrl}/${post.slug}`;
  const articles = getPostsBySection(post.section);
  const index = articles.findIndex(item => item.slug === post.slug);
  const previous = articles[index - 1];
  const next = articles[index + 1];
  const related = getRelatedPosts(post).filter(item =>
    item.section !== section || (item.slug !== previous?.slug && item.slug !== next?.slug)
  );
  const author = personSchema(siteUrl);
  const isCommit = section === "systems" && slug === "two-phase-commit";
  const accent = "Fatal Flaw";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${postUrl}#post`,
        headline: post.title,
        description: post.description || undefined,
        datePublished: post.date ?? undefined,
        dateModified: post.lastmod ?? post.date ?? undefined,
        image: `${postUrl}/opengraph-image`,
        url: postUrl,
        mainEntityOfPage: postUrl,
        author,
        publisher: author,
        articleSection: label,
        keywords: post.tags.length ? post.tags.join(", ") : undefined,
        wordCount: post.words,
        inLanguage: "en",
        isPartOf: { "@type": "Blog", "@id": `${siteUrl}/blog#blog`, url: `${siteUrl}/blog` },
      },
      breadcrumbSchema([
        { name: "Writing", url: `${siteUrl}/blog` },
        { name: label, url: hubUrl },
        { name: post.title, url: postUrl },
      ]),
    ],
  };

  return (
    <article className={styles.reader} id="article-top">
      <JsonLd data={jsonLd} />
      <div className={styles.tools}>
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Writing", href: "/blog" },
            { label, href: `/blog/${post.section}` },
            { label: shortTitle(post.title) },
          ]}
          className={styles.crumbs}
        />
        <CopyLinkButton url={postUrl} />
      </div>
      <header className={isCommit ? styles.splitHero : styles.hero}>
        <div>
          <Link className={styles.tag} href={`/blog/${post.section}`}>{label} &nbsp; / &nbsp; Essay</Link>
          <h1>
            {isCommit && post.title.endsWith(accent)
              ? <>{post.title.slice(0, -accent.length)}<em>{accent}</em></>
              : post.title}
          </h1>
          {post.description && <p>{post.description}</p>}
          <div className={styles.by}>
            <Link href="/about">{SITE.name}</Link>{" "}
            <span>
              <time dateTime={post.date ?? undefined}>{formatHumanDate(post.date)}</time>
              {post.lastmod && <> · Updated <time dateTime={post.lastmod}>{formatHumanDate(post.lastmod)}</time></>}
              {" · "}{post.readMin} min read
            </span>
          </div>
        </div>
        {isCommit && <CrashDiagram />}
      </header>
      <Contents items={isCommit ? [...post.toc,
        { id: "latency", text: "Latency calculator" },
        { id: "quiz", text: "Quick quiz" },
      ] : post.toc}>
        <div className={`post-content ${styles.prose}`} dangerouslySetInnerHTML={{ __html: post.html }} />
        <CodeCopyEnhancer />
        <WhiteboardEnhancer />
        {isCommit && <CommitExercises />}
        <nav className={styles.pager} aria-label="Article navigation">
          <div className={styles.position}>
            <Link href={`/blog/${section}`}>{label} <span>· {index + 1} of {articles.length}</span></Link>
            <a href="#article-top">Back to top ↑</a>
          </div>
          <div className={styles.steps}>
            {previous && <Link rel="prev" href={`/blog/${section}/${previous.slug}`}>
              <span>← Previous</span>{previous.title}
            </Link>}
            {next && <Link rel="next" href={`/blog/${section}/${next.slug}`}>
              <span>Next →</span>{next.title}
            </Link>}
          </div>
          <Link className={styles.archive} href={`/blog/${section}`}>All articles in {label} ↗</Link>
        </nav>
        {related.length > 0 && <aside aria-label="See also" className={styles.related}>
          <h2 className={styles.tag}>See also</h2>
          {related.map((item) => (
            <Link key={`${item.section}/${item.slug}`} href={`/blog/${item.section}/${item.slug}`}>
              {item.title}
              <span>{formatPostDate(item.date)}</span>
            </Link>
          ))}
        </aside>}
      </Contents>
    </article>
  );
}
