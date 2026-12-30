// Run after bun run build. Check the generated site without starting a server.
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

const output = (file) =>
  readFile(new URL("../.next/server/app/" + file, import.meta.url), "utf8");
const page = (path) =>
  output((path === "/" ? "index" : path.slice(1)) + ".html");

test("sitemap pages render a heading and a matching canonical link", async (t) => {
  const sitemap = await output("sitemap.xml.body");
  const paths = Array.from(
    sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, url]) => new URL(url).pathname,
  );
  for (const path of [
    "/",
    "/projects",
    "/work/graph-rca",
    "/work/complianceos",
    "/about",
    "/blog",
    "/lab",
    "/blog/systems/two-phase-commit",
  ])
    assert.ok(paths.includes(path), path);
  for (const path of paths) {
    const html = await page(path);
    assert.match(html, /<h1[ >]/, path);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, path);
    assert.equal(new URL(canonical).pathname, path);
  }
  t.diagnostic(paths.length + " pages checked");
});

test("home links to the case studies and renders illustration controls", async () => {
  const html = await page("/");
  for (const href of [
    "/work/complianceos",
    "/work/graph-rca",
    "/blog",
    "/projects",
    "#work",
    "#contact",
  ])
    assert.ok(html.includes('href="' + href + '"'), href);
  assert.match(html, /<canvas/);
  assert.match(html, /aria-label="Next form"/);
});

test("featured essay links to a working article with interactive exercises", async () => {
  const path = "/blog/systems/two-phase-commit";
  assert.ok((await page("/blog")).includes('href="' + path + '"'));
  const html = await page(path);
  assert.match(html, /Restore coordinator/);
  assert.match(html, /id="latency"/);
  assert.match(html, /id="quiz"/);
});

test("all project artwork renders", async () => {
  for (const name of [
    "ComplianceOS",
    "graph-rca",
    "permission-mongo",
    "frames",
    "branches",
    "scans",
    "script",
  ]) {
    const svg = await readFile(
      new URL("../public/covers/" + name + ".svg", import.meta.url),
    );
    const image = await sharp(svg).resize(300).png().toBuffer();
    assert.ok(image.length > 0, name);
  }
});

test("projects and experience have distinct navigation and breadcrumbs", async () => {
  for (const [path, section] of [
    ["/projects", "projects"],
    ["/experience", "experience"],
    ["/work/complianceos", "projects"],
    ["/experience/onfinance-ai", "experience"],
  ]) {
    const html = await page(path);
    const main = html.match(/<nav [^>]*aria-label="Main"[^]*?<\/nav>/)?.[0];
    assert.ok(
      main?.includes('href="/projects"') && main.includes('href="/experience"'),
      path,
    );
    assert.ok(
      main
        .match(/<a [^>]*aria-current="page"[^>]*>/)?.[0]
        .includes('href="/' + section + '"'),
      path,
    );
    if (path.split("/").length > 2)
      assert.ok(
        html
          .match(/<nav [^>]*aria-label="Breadcrumb"[^]*?<\/nav>/)?.[0]
          .includes('href="/' + section + '"'),
        path,
      );
  }
});

test("article pagination follows the topic order and stops at both ends", async () => {
  const sitemap = await output("sitemap.xml.body");
  const paths = Array.from(
    sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, url]) => new URL(url).pathname,
  ).filter((path) => /^\/blog\/[^/]+\/[^/]+$/.test(path));
  assert.ok(paths.length);
  for (const path of paths) {
    const topic = paths.filter(
      (item) => item.split("/")[2] === path.split("/")[2],
    );
    const index = topic.indexOf(path);
    const nav = (await page(path)).match(
      /<nav [^>]*aria-label="Article navigation"[^]*?<\/nav>/,
    )?.[0];
    assert.ok(nav, path);
    for (const [rel, target] of [
      ["prev", topic[index - 1]],
      ["next", topic[index + 1]],
    ]) {
      const anchor = nav.match(
        new RegExp('<a [^>]*rel="' + rel + '"[^>]*>'),
      )?.[0];
      assert.equal(anchor?.match(/href="([^"]+)"/)?.[1], target, path);
    }
  }
});

test("each lab opens with a guided example before free play", async () => {
  const gallery = await page("/lab");
  const paths = [...gallery.matchAll(/href="(\/lab\/[a-z-]+)"/g)].map(
    (match) => match[1],
  );
  assert.equal(new Set(paths).size, 5);
  for (const path of new Set(paths)) {
    const html = await page(path);
    assert.match(html, /aria-label="Guided experiment"/, path);
    assert.match(html, /Skip to free play/, path);
    assert.doesNotMatch(html, /type="range"/, path);
    assert.match(html, /href="\/blog\/.+?"/, path);
  }
});
