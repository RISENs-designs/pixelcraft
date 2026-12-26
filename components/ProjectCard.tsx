import Link from "next/link";
import type { Project } from "@/lib/portfolio";

export default function ProjectCard({ p }: { p: Project }) {
  return (
    <Link href={`/work/${p.slug}`} className="block overflow-hidden rounded-2xl border border-white/10 bg-graphite hover:border-signal">
      {p.cover_url ? <img src={p.cover_url} alt="" loading="lazy" className="aspect-video w-full object-cover" /> : <div className="aspect-video bg-steel" />}
      <div className="p-5">
        {p.featured && <p className="text-xs font-semibold uppercase tracking-widest text-signal">Featured</p>}
        <h2 className="text-xl font-bold">{p.title}</h2>
        <p className="mt-1 text-sm text-ash">{p.project_categories.name}</p>
      </div>
    </Link>
  );
}
