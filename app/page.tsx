import Hero from "@/components/Hero";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SERVICES, SITE, mailto, slugify, waAbout } from "@/lib/site";

const Eyebrow = ({ children }: { children: string }) => (
  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-signal">{children}</p>
);
const H2 = "text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.05]";

const PROCESS = [
  ["Tell us", "Share your idea, goals, deadline and budget on WhatsApp or email."],
  ["Agree", "We confirm scope, price and timeline with you before work begins."],
  ["Craft", "You see drafts along the way and give feedback."],
  ["Deliver", "You receive the final files or the launched site."],
];
const FAQ = [
  ["How much will my project cost?", "It depends on the scope. Send us your requirements and we will quote before any work starts."],
  ["How long does it take?", "Timelines vary by project. We agree a date with you as part of the quote."],
  ["How do I start?", "Message us on WhatsApp or send an email with what you need and when you need it."],
  ["Can you handle something not listed?", "Ask us. We will tell you plainly whether we can take it on."],
];

export default function Home() {
  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-24 focus:z-[60] focus:bg-signal focus:p-3">Skip to content</a>
      <Nav />
      <Motion />
      <div data-progress aria-hidden className="fixed inset-x-0 top-0 z-[70] h-1 origin-left scale-x-0 bg-signal" />
      <main>
        <Hero />

        <div aria-hidden className="relative overflow-hidden py-10">
          {[1, -1].map((dir) => (
            <div key={dir} data-band={dir} className="flex w-max whitespace-nowrap font-display text-[clamp(2.8rem,8vw,7rem)] font-bold uppercase leading-[1.1]">
              {[0, 1].flatMap((n) => SERVICES.map((s) => (
                <span key={n + s.name} className={`inline-block pr-10 ${dir > 0 ? "text-bone" : "outline-text"}`}>{s.name} <b className="text-signal">■</b></span>
              )))}
            </div>
          ))}
        </div>

        <section id="about" className="relative overflow-hidden py-28">
          <div data-parallax className="glow absolute -left-1/3 -top-20 h-[40rem] w-[60rem]" />
          <div className="wrap relative grid gap-14 lg:grid-cols-2">
            <div data-reveal>
              <Eyebrow>About us</Eyebrow>
              <h2 className={H2}>Where imagination meets engineering.</h2>
            </div>
            <div className="space-y-5 text-lg text-ash">
              <p data-light className="text-bone">Pixel Craft brings design, digital media and technology under one roof, so a poster, a film and a website for the same idea can speak one language.</p>
              <p data-light className="text-bone">Our commitment is simple: listen carefully, be clear about scope and price, and care about the details down to the last pixel.</p>
              <dl className="grid grid-cols-2 gap-4 pt-4">
                {[[SERVICES.length, "creative and tech disciplines"], [SERVICES.reduce((n, s) => n + s.items.length, 0), "kinds of work we offer"]].map(([n, label]) => (
                  <div key={label} className="glass flex flex-col-reverse rounded-2xl p-5">
                    <dt className="text-sm">{label}</dt>
                    <dd data-count className="font-display text-4xl font-bold text-bone">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="services" className="bg-graphite py-24">
          <div className="wrap w-full">
            <Eyebrow>Services</Eyebrow>
            <h2 className={H2}>Six crafts. One studio.</h2>
          </div>
          <div className="wrap mt-10 w-full">
            <div className="snap-x overflow-x-auto pb-4">
              <div data-flip className="flex w-max gap-5 lg:grid lg:w-full lg:grid-cols-3">
                {SERVICES.map((s, i) => (
                  <article key={s.name} className="flex w-[min(78vw,24rem)] lg:w-auto snap-start flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-steel to-void p-7">
                    <span className="font-display text-sm text-signal">0{i + 1}</span>
                    <h3 className="mt-4 text-2xl font-bold">{s.name}</h3>
                    <p className="mt-2 text-ash">{s.line}</p>
                    <ul className="my-6 flex flex-wrap content-start gap-2">
                      {s.items.map((x) => <li key={x} className="rounded-full border border-white/10 px-3 py-1 text-xs text-ash">{x}</li>)}
                    </ul>
                    <a href={waAbout(s.name)} target="_blank" rel="noopener noreferrer" className="mt-auto py-2 text-sm font-semibold hover:text-signal">Discuss this service →</a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="py-28">
          <div className="wrap">
            <div data-reveal>
              <Eyebrow>Our work</Eyebrow>
              <h2 className={H2}>Real projects only.</h2>
              <p className="mt-5 max-w-xl text-lg text-ash">Browse our work by service. You can also ask us for samples relevant to your project.</p>
            </div>
            <ul data-flip className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => (
                <li key={s.name}>
                  <a href={`/services/${slugify(s.name)}`} className="group block rounded-2xl border border-white/10 bg-graphite p-6 transition-colors hover:border-signal">
                    <span aria-hidden className="mb-10 block h-2 w-12 bg-signal/70 transition-all group-hover:w-24" />
                    <h3 className="text-xl font-bold">{s.name}</h3>
                    <p className="mt-1 text-sm text-ash">View projects →</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-graphite py-28">
          <div className="wrap">
            <div data-reveal><Eyebrow>How it works</Eyebrow><h2 className={H2}>A clear path from idea to delivery.</h2></div>
            <ol data-steps className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS.map(([t, d], i) => (
                <li key={t} className="relative pt-5">
                  <span data-line aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left bg-signal" />
                  <span className="text-sm text-ash">Step {i + 1}</span>
                  <h3 className="mt-2 text-2xl font-bold">{t}</h3>
                  <p className="mt-2 text-ash">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="py-28">
          <div className="wrap max-w-3xl">
            <div data-reveal><Eyebrow>FAQ</Eyebrow><h2 className={H2}>Before you ask.</h2></div>
            <div className="mt-10">
              {FAQ.map(([q, a]) => (
                <details key={q} className="border-b border-white/10 py-5">
                  <summary className="cursor-pointer text-lg font-semibold">{q}</summary>
                  <p className="mt-3 text-ash">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="py-20">
          <div className="wrap">
            <div data-pixels className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#3a060d] via-graphite to-void p-8 md:p-16">
              <Eyebrow>Contact</Eyebrow>
              <h2 className={H2}>Creative Minds.<br />Digital Excellence.</h2>
              <p className="mt-5 max-w-lg text-lg text-ash">Tell us what you want to make, and when you need it.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-red">Chat on WhatsApp</a>
                <a href={mailto("Project enquiry")} className="btn btn-line">Send an Email</a>
                <a href={mailto("Quote request: service, details, deadline, budget")} className="btn btn-line">Request a Quote by Email</a>
              </div>
              <p className="mt-8 break-all text-sm text-ash">{SITE.email}<br />{SITE.phone}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
