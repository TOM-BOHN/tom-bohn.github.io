'use client'

import type { VisibleSidebarSide } from '@/components/xanga/XangaLayoutContext'

function ChevronIcon({ pointsTo }: { pointsTo: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={pointsTo === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  )
}

function SwapIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7" />
    </svg>
  )
}

/**
 * Thin full-height strip on the sidebar's inner edge (desktop only). The
 * whole strip toggles the sidebar; the small button at the top moves the
 * sidebar to the other side. When collapsed, only this rail remains.
 */
export function XangaSidebarRail({
  side,
  collapsed,
  panelId,
  onToggle,
  onSwapSide,
}: {
  side: VisibleSidebarSide
  collapsed: boolean
  panelId: string
  onToggle: () => void
  onSwapSide: () => void
}) {
  // Chevron points the way the sidebar will move: outward to hide it,
  // inward to bring it back.
  const outward = side
  const inward = side === 'left' ? 'right' : 'left'
  const toggleLabel = collapsed ? 'Show sidebar' : 'Hide sidebar'

  return (
    <div className="xanga-rail hidden lg:flex flex-col shrink-0 self-stretch">
      {!collapsed && (
        <button
          type="button"
          onClick={onSwapSide}
          className="xanga-rail-btn xanga-rail-swap flex h-9 w-full shrink-0 items-center justify-center"
          aria-label={`Move sidebar to the ${inward}`}
          title={`Move sidebar to the ${inward}`}
        >
          <SwapIcon />
        </button>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-controls={panelId}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="xanga-rail-btn flex w-full flex-1 flex-col items-center"
      >
        <span className="sticky top-24 flex flex-col items-center gap-2 py-3">
          <ChevronIcon pointsTo={collapsed ? inward : outward} />
          <span className="xanga-rail-grip" aria-hidden="true" />
          <ChevronIcon pointsTo={collapsed ? inward : outward} />
        </span>
      </button>
    </div>
  )
}
