import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { getCategories } from "@/lib/portfolio";

export const revalidate = 60;
export const metadata: Metadata = { title: "Services | Pixel Craft" };

export default async function Services() {
  const categories = await getCategories();
  return (
    <Shell>
      <h1 className="text-5xl font-bold">Services</h1>
      <ul className="mt-10 grid gap-5 md:grid-cols-2">
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={`/services/${c.slug}`} className="block h-full rounded-2xl border border-white/10 bg-graphite p-7 hover:border-signal">
              <h2 className="text-2xl font-bold">{c.name}</h2>
              <p className="mt-2 text-ash">{c.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
