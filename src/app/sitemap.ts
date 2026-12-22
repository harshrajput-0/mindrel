import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const PAGES = [
  "",
  "/docs",
  "/faq",
  "/about",
  "/contact",
  "/developer",
  "/terms",
  "/privacy",
  "/cookies",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${siteUrl}${path}` }));
}
