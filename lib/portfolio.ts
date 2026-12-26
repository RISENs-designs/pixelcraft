import { createClient } from "@supabase/supabase-js";
import { SERVICES, slugify } from "@/lib/site";

export type Category = { id: string; slug: string; name: string; summary: string; offerings: string[] };
export type Media = { id: string; kind: "image" | "video"; url: string; alt: string; sort_order: number };
export type Project = {
  id: string; slug: string; title: string; description: string; cover_url: string | null;
  completed_on: string | null; client_name: string | null; tags: string[]; tools: string[];
  featured: boolean; external_url: string | null;
  project_categories: { slug: string; name: string };
  project_media: Media[];
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Public, read-only client. Row Level Security limits it to published work.
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

const fallback: Category[] = SERVICES.map((s) => ({ id: slugify(s.name), slug: slugify(s.name), name: s.name, summary: s.line, offerings: s.items }));
const SELECT = "*, project_categories!inner(slug, name), project_media(*)";

export async function getCategories(): Promise<Category[]> {
  if (!db) return fallback;
  const { data, error } = await db.from("project_categories").select("*").order("sort_order");
  if (error) throw new Error(`Categories could not be loaded: ${error.message}`);
  return data;
}

export async function getProjects(category?: string): Promise<Project[]> {
  if (!db) return [];
  let query = db.from("projects").select(SELECT).eq("status", "published");
  if (category) query = query.eq("project_categories.slug", category);
  const { data, error } = await query
    .order("featured", { ascending: false }).order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error(`Projects could not be loaded: ${error.message}`);
  return data as Project[];
}

export async function getProject(slug: string): Promise<Project | null> {
  if (!db) return null;
  const { data, error } = await db.from("projects").select(SELECT).eq("status", "published").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`The project could not be loaded: ${error.message}`);
  const p = data as Project | null;
  p?.project_media.sort((a, b) => a.sort_order - b.sort_order);
  return p;
}
