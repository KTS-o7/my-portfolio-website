import type { Metadata } from "next";
import { Suspense } from "react";
import Gallery, { GalleryView } from "./Gallery";
import { cards } from "./cards";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects & publications",
  description:
    "Projects and publications by Krishnatejaswi Shenthar: graph-rca, permission-mongo, BetterBingImageDownloader, a Clang complexity plugin, and papers in IJEECS and IEEE Xplore.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <Suspense fallback={<GalleryView cards={cards} />}>
      <Gallery cards={cards} />
    </Suspense>
  );
}
