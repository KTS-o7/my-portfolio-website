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

test("selected project artwork renders", async () => {
  for (const name of ["ComplianceOS", "graph-rca", "permission-mongo"]) {
    const svg = await readFile(new URL("../public/covers/" + name + ".svg", import.meta.url));
    const image = await sharp(svg).resize(300).png().toBuffer();
    assert.ok(image.length > 0, name);
  }
});
