"use client";

import { useState } from "react";
import type { ReleaseScreenshot } from "@/lib/releaseModel";
import { CollapsiblePanel } from "@/components/ui/CollapsiblePanel";

const percent = (share: number) => `${Math.max(1, Math.round(share * 100))}%`;

function Shot({
  src,
  label,
  caption,
}: {
  src: string;
  label: string;
  caption: string;
}) {
  return (
    <figure className="min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${label} page ${caption.toLowerCase()} this release`}
        width={640}
        height={400}
        loading="lazy"
        decoding="async"
        className="aspect-[8/5] w-full rounded-md border border-border bg-bg-primary object-cover object-top"
      />
      <figcaption className="mt-1 font-mono text-[0.65rem] uppercase tracking-widest text-text-secondary">
        {caption}
      </figcaption>
    </figure>
  );
}

/**
 * The site before and after a release, from `npm run releases:shots`:
 * collapsed by default (a row like "Pull requests"), then one page at a time,
 * biggest change first, desktop width, top of the page. Only pages that
 * changed by 5% or more are listed (the builder filters them).
 */
export function BeforeAfter({ shots }: { shots: ReleaseScreenshot[] }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(0);
  const pages = shots;
  const shot = pages[pick] ?? pages[0];
  if (!shot) return null;
  return (
    <CollapsiblePanel
      title={`Before & after (${pages.length} page${pages.length === 1 ? "" : "s"})`}
      isExpanded={open}
      onToggle={() => setOpen((v) => !v)}
      headingLevel={5}
      headingClassName="text-sm font-semibold text-text-secondary"
      className="mt-3 border-t border-border/70"
      headerClassName="pt-2"
      bodyClassName="pb-1"
    >
      <div className="rounded-md border border-border bg-bg-primary/40 p-2.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-text-secondary">
            <span className="font-semibold text-text-primary">
              {shot.label}
            </span>
            : {percent(shot.change)} of the page changed
          </p>
          {pages.length > 1 && (
            <div
              role="group"
              aria-label="Page"
              className="inline-flex rounded-md border border-border bg-bg-secondary p-0.5"
            >
              {pages.map((p, i) => (
                <button
                  key={p.page}
                  type="button"
                  aria-pressed={i === pick}
                  onClick={() => setPick(i)}
                  className={`rounded px-2 py-0.5 text-[0.7rem] font-semibold transition-colors ${
                    i === pick
                      ? "bg-accent-orange/15 text-accent-orange"
                      : "text-text-secondary hover:text-accent-orange"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Shot src={shot.before} label={shot.label} caption="Before" />
          <Shot src={shot.after} label={shot.label} caption="After" />
        </div>
      </div>
    </CollapsiblePanel>
  );
}
