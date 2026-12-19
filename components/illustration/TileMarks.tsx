import { INK, InkFlat, InkLine, InkShape, InkStroke, InkSvg, PALETTE, ellipsePath, starPath } from '@/components/illustration/ink'

/*
 * Picker-tile marks for the bio-picture dress-up that stand for no part at all:
 * None (first stop on every row) and Custom (the outfit row's stop for a mix
 * of your own). Ink style, the 100×80 tile band the hat tiles use.
 */

/** The tile band the hat tiles use. */
const TILE_BAND = '0 0 100 80'

/** None: an empty pale ring crossed by a red slash (pale, so it shows on a dark tile too). */
export function NoneTileArt({ className }: { className?: string }) {
  return (
    <InkSvg viewBox={TILE_BAND} className={className}>
      <InkStroke d={ellipsePath(50, 40, 27, 27)} color={PALETTE.steel.base} width={5} />
      <InkStroke d="M31 21 L69 59" color={PALETTE.red.base} width={6} />
    </InkSvg>
  )
}

/** Custom: a dress form on its stand, with a sparkle for a look of your own. */
export function CustomOutfitArt({ className }: { className?: string }) {
  return (
    <InkSvg viewBox={TILE_BAND} className={className}>
      <InkLine d="M50 60 V72 M40 74 H60" width={INK.medium * 1.4} />
      <InkShape
        d="M40 14 Q50 9 60 14 L67 22 Q63 34 64 46 Q65 56 58 60 H42 Q35 56 36 46 Q37 34 33 22 Z"
        paint={PALETTE.bone}
        light={[-2, -2]}
        weight={INK.medium}
      />
      <InkLine d="M41 34 Q50 38 59 34" />
      <InkFlat d={ellipsePath(50, 10, 4, 3)} paint={PALETTE.wood} />
      <InkFlat d={starPath(75, 20, 9, 3.6, 4)} paint={PALETTE.gold} />
    </InkSvg>
  )
}
