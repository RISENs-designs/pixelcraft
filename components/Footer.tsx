import { Mark } from "@/components/Nav";
import { NAV, SERVICES, SITE, mailto, slugify } from "@/lib/site";

export default function Footer() {
  return (
    <>
      <footer className="border-t border-white/10 pb-28 pt-16">
        <div className="wrap grid gap-10 md:grid-cols-4">
          <div><Mark /><p className="mt-4 text-ash">Where Creativity Meets Technology.</p></div>
          <div><h2 className="mb-3 font-semibold">Quick links</h2><ul className="space-y-2 text-sm text-ash">{NAV.map(([l, h]) => <li key={h}><a href={h}>{l}</a></li>)}</ul></div>
          <div><h2 className="mb-3 font-semibold">Services</h2><ul className="space-y-2 text-sm text-ash">{SERVICES.map((s) => <li key={s.name}><a href={`/services/${slugify(s.name)}`}>{s.name}</a></li>)}</ul></div>
          <div><h2 className="mb-3 font-semibold">Contact</h2><ul className="space-y-2 break-all text-sm text-ash"><li><a href={mailto("Hello Pixel Craft")}>{SITE.email}</a></li><li><a href="tel:+918848913042">{SITE.phone}</a></li></ul></div>
        </div>
        <p className="wrap mt-12 text-sm text-ash">© 2026 Pixel Craft. All Rights Reserved.</p>
      </footer>

      <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with Pixel Craft on WhatsApp" className="fixed bottom-20 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#1faf54] shadow-xl">
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
          <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z" />
          <path d="M9 8.5c-.3 3 3 6.500 6.300 6.500l.9-1.600-2.200-1-1 1c-1.300-.5-2.300-1.600-2.800-2.800l1-1-1-2.200z" />
        </svg>
      </a>
    </>
  );
}
