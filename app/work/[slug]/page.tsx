import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Gallery from "@/components/Gallery";
import { getProject } from "@/lib/portfolio";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: `${p.title} | Pixel Craft`, description: p.description.slice(0, 160), openGraph: { images: p.cover_url ? [p.cover_url] : [] } } : {};
}

export default async function Work({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const facts = [
    ["Client", p.client_name],
    ["Completed", p.completed_on && new Date(p.completed_on).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })],
    ["Tools", p.tools.join(", ")],
    ["Tags", p.tags.join(", ")],
  ].filter(([, v]) => v);
  return (
    <Shell>
      <Link href={`/services/${p.project_categories.slug}`} className="text-sm text-signal">← {p.project_categories.name}</Link>
      <h1 className="mt-3 text-4xl font-bold md:text-6xl">{p.title}</h1>
      <p className="mt-5 max-w-2xl whitespace-pre-line text-lg text-ash">{p.description}</p>
      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
        {facts.map(([k, v]) => <div key={k}><dt className="text-sm text-ash">{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {p.external_url && <a href={p.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-8">Visit project</a>}
      <Gallery media={p.project_media} title={p.title} />
    </Shell>
  );
}
