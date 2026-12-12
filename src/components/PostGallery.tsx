"use client";

import { useState } from "react";
import Link from "next/link";

export function PostGallery({ cover, extras = [], alt, href }: {
  cover: string;
  extras?: string[];
  alt: string;
  href?: string;
}) {
  const [index, setIndex] = useState(0);
  const photos = [cover, ...extras];
  const photo = <img loading="lazy" src={photos[index] ?? cover} alt={alt} className="size-full object-cover" />;
  return (
    <>
      {href ? <Link href={href} className="block size-full">{photo}</Link> : photo}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 rounded-full bg-black/55">
          {photos.map((url,i) => (
            <button key={url} aria-label={`${i+1} / ${photos.length}`} aria-pressed={index === i}
              onClick={() => setIndex(i)} className="grid size-7 place-items-center">
              <span className={index === i ? "size-2 rounded-full bg-white" : "size-2 rounded-full bg-white/50"} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
