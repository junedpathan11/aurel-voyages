"use client";

import { useState } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/lib/content";

interface GalleryProps {
  images: readonly GalleryImage[];
  /** Journey title, used in accessible labels. */
  title: string;
}

/**
 * Keyboard-accessible editorial gallery (M2). Narrow client boundary: only
 * the image switcher is interactive. Controls are native buttons (Tab and
 * Enter/Space work without custom key handling), arrow keys move between
 * images when focus is inside the gallery, and a polite live region
 * announces the current image. There is no autoplay.
 */
export function Gallery({ images, title }: GalleryProps) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  if (!current) return null;

  // A single approved image is a plain captioned figure — no controls needed.
  if (images.length === 1) {
    return (
      <figure data-journey-gallery className="overflow-hidden rounded-[12px] bg-midnight">
        <div className="relative aspect-[16/10]">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 768px, 55vw"
            className="object-cover"
          />
        </div>
        <figcaption className="px-5 py-4 md:px-6">
          <span className="font-editorial text-[17px] italic leading-snug text-ivory">
            {current.caption}
          </span>
        </figcaption>
      </figure>
    );
  }

  const goTo = (next: number) => {
    setIndex(((next % images.length) + images.length) % images.length);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  return (
    <div data-journey-gallery onKeyDown={onKeyDown}>
      <figure className="overflow-hidden rounded-[12px] bg-midnight">
        <div className="relative aspect-[16/10]">
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 768px, 55vw"
            className="object-cover"
          />
        </div>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4 text-ivory md:px-6">
          <span className="font-editorial text-[17px] italic leading-snug">{current.caption}</span>
          <span className="text-[12px] uppercase tracking-[0.18em] text-ivory/70" aria-live="polite">
            {index + 1} of {images.length} · {title}
          </span>
        </figcaption>
      </figure>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={`Previous image for ${title}`}
            onClick={() => goTo(index - 1)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-charcoal/25 bg-transparent text-charcoal transition-colors hover:border-gold-text hover:text-gold-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
              <path d="M17.5 10 H2.5" />
              <path d="M8 3.5 L2.5 10 L8 16.5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Next image for ${title}`}
            onClick={() => goTo(index + 1)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-charcoal/25 bg-transparent text-charcoal transition-colors hover:border-gold-text hover:text-gold-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
              <path d="M2.5 10 H17.5" />
              <path d="M12 3.5 L17.5 10 L12 16.5" />
            </svg>
          </button>
        </div>
        <p className="text-[12px] uppercase tracking-[0.16em] text-muted">
          Use the buttons or arrow keys
        </p>
      </div>

      {images.length > 1 ? (
        <ul className="mt-5 flex gap-3" aria-label={`All images for ${title}`}>
          {images.map((image, thumbIndex) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => goTo(thumbIndex)}
                aria-label={`Show image ${thumbIndex + 1}: ${image.caption}`}
                aria-current={thumbIndex === index ? "true" : undefined}
                className={`relative block h-16 w-24 overflow-hidden rounded-[8px] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text ${
                  thumbIndex === index ? "ring-2 ring-gold-text ring-offset-2 ring-offset-ivory" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={image.src} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
