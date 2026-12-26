"use client";
import { useRef, useState } from "react";
import type { Media } from "@/lib/portfolio";

const youtubeId = (u: string) => u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];

export default function Gallery({ media, title }: { media: Media[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Media | null>(null);
  const show = (m: Media) => { setOpen(m); dialog.current?.showModal(); };
  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {media.map((m) => {
          if (m.kind === "image")
            return (
              <button key={m.id} onClick={() => show(m)} aria-label={`View full screen: ${m.alt || title}`} className="overflow-hidden rounded-2xl border border-white/10">
                <img src={m.url} alt={m.alt || title} loading="lazy" className="aspect-video w-full object-cover transition-transform hover:scale-105" />
              </button>
            );
          const yt = youtubeId(m.url);
          return yt ? (
            <iframe key={m.id} src={`https://www.youtube-nocookie.com/embed/${yt}`} title={m.alt || title} loading="lazy" allowFullScreen className="aspect-video w-full rounded-2xl" />
          ) : (
            <video key={m.id} src={m.url} controls playsInline preload="metadata" aria-label={m.alt || title} className="aspect-video w-full rounded-2xl bg-graphite" />
          );
        })}
      </div>
      <dialog ref={dialog} onClose={() => setOpen(null)} aria-label={title} className="m-auto max-h-[94svh] max-w-[94vw] bg-transparent text-bone backdrop:bg-black/90">
        <form method="dialog" className="mb-2 text-right"><button className="btn btn-line bg-void">Close</button></form>
        {open && <img src={open.url} alt={open.alt || title} className="max-h-[80svh] max-w-full rounded-xl" />}
      </dialog>
    </>
  );
}
