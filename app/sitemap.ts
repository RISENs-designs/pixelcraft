import type { MetadataRoute } from "next";
import { getCategories, getProjects } from "@/lib/portfolio";
import { SITE } from "@/lib/site";

export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, projects] = await Promise.all([getCategories(), getProjects()]);
  return ["", "/services", ...categories.map((c) => `/services/${c.slug}`), ...projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: SITE.url + path }));
}
