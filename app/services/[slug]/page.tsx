import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import ProjectCard from "@/components/ProjectCard";
import { getCategories, getProjects } from "@/lib/portfolio";
import { waAbout } from "@/lib/site";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getCategories()).find((c) => c.slug === slug);
export const generateStaticParams = async () => (await getCategories()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  return c ? { title: `${c.name} | Pixel Craft`, description: c.summary } : {};
}

export default async function Service({ params }: Props) {
  const category = await find((await params).slug);
  if (!category) notFound();
  const projects = await getProjects(category.slug);
  return (
    <Shell>
      <h1 className="text-4xl font-bold md:text-6xl">{category.name}</h1>
      <p className="mt-4 text-lg text-ash">{category.summary}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {category.offerings.map((x) => <li key={x} className="rounded-full border border-white/15 px-3 py-1 text-sm text-ash">{x}</li>)}
      </ul>
      <a href={waAbout(category.name)} target="_blank" rel="noopener noreferrer" className="btn btn-red mt-8">Discuss this service</a>
      {projects.length ? (
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <li key={p.id}><ProjectCard p={p} /></li>)}</ul>
      ) : (
        <p className="mt-14 rounded-2xl border border-dashed border-white/15 p-8 text-ash">No projects published here yet. Message us to ask for samples.</p>
      )}
    </Shell>
  );
}
