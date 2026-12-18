import { INK, INK_STICKER, InkFlat, InkLine, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'

/*
 * The holiday card's sealed envelope, in the ink style
 * (components/illustration/ink.tsx): a cream envelope, its flap closed with
 * a red wax seal and a sprig of holly. viewBox 240 × 160. INK_STICKER's
 * pale edge lifts it off the dark sky; on Light and Xanga the ink outline
 * carries it. The flap is its own group (`.envelope-flap`) so
 * app/greetings.css can lift it on hover.
 */

const BODY = 'M14 30 Q120 24 226 30 L228 148 Q120 154 12 148 Z'
const FLAP = 'M14 30 Q120 24 226 30 Q170 78 122 102 Q70 78 14 30 Z'
const FOLDS = 'M12 148 Q66 108 104 92 M228 148 Q176 108 138 92'
const LEAF = (x: number, y: number, flip: 1 | -1) =>
  `M${x} ${y} q${10 * flip} -10 ${22 * flip} -6 q${-2 * flip} 4 ${2 * flip} 8 q${-12 * flip} 6 ${-24 * flip} -2 Z`

export function EnvelopeArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden="true" focusable="false" overflow="visible">
      <g filter={INK_STICKER}>
        <InkShape d={BODY} paint={PALETTE.bone} light={[-3, -2]} />
        <InkLine d={FOLDS} width={INK.medium} />
        <g className="envelope-flap">
          <InkShape d={FLAP} paint={PALETTE.white} light={[-2, -3]} />
          <InkShape d={LEAF(104, 98, -1)} paint={PALETTE.green} light={[-1, -1]} weight={INK.medium} />
          <InkShape d={LEAF(138, 98, 1)} paint={PALETTE.green} light={[-1, -1]} weight={INK.medium} />
          <InkShape d={ellipsePath(121, 100, 15, 14)} paint={PALETTE.red} light={[-2, -2]} weight={INK.medium} />
          <InkLine d="M114 100 L128 100 M121 93 L121 107 M116 95 L126 105 M126 95 L116 105" width={INK.detail} />
          <InkFlat d={ellipsePath(104, 112, 3.5, 3.5)} paint={PALETTE.red} />
          <InkFlat d={ellipsePath(110, 115, 3, 3)} paint={PALETTE.red} />
        </g>
      </g>
    </svg>
  )
}
