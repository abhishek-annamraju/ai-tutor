"use client";

import { useState } from "react";

/**
 * A planet's base layer: the fallback gradient always paints, and the photo (if present and it
 * loads) covers it. If the image 404s — e.g. a world without panoramas yet — the gradient shows
 * through, so the scene is never broken. Parent must be `relative`.
 */
export function PlanetBackdrop({
  image,
  gradient,
  alt = "",
}: {
  image?: string;
  gradient: string;
  alt?: string;
}) {
  const [ok, setOk] = useState(true);
  return (
    <>
      <div className="absolute inset-0" style={{ background: gradient }} />
      {image && ok && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={image}
          src={image}
          alt={alt}
          onError={() => setOk(false)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </>
  );
}
