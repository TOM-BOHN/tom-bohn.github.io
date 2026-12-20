import type { ReactNode } from 'react'
import { INK, InkFlat, InkLine, InkShape, InkStroke, InkSvg, PALETTE, ellipsePath, starPath, type Paint } from '@/components/illustration/ink'
import { DressMove, sparklePath } from '@/components/illustration/DressMove'
import type { BrimHatId } from '@/lib/winterHatModel'

/*
 * Hats for the bio picture (Winter Disco): Santa, elf, knit beanie, reindeer
 * headband, trapper hat, Christmas tree, Viking helmet, pirate tricorn,
 * wizard hat and top hat,
 * drawn in the site's ink style (components/illustration/ink.tsx). One wobble
 * filter per drawing; parts that move (Santa's pom, the elf bell, the tree's
 * sparkles) are drawn over it, outside the filter (BRIM_HAT_MOVING). Spec: docs/specs/disco-seasons.md.
 *
 * viewBox is 100 × 80. The brim / head-fit band spans nearly the full width
 * (so CSS width maps to the head) and sits on the bottom edge (y ≈ 76–80),
 * which the overlay anchors to `--hat-brim`. Santa/Elf fur can overhang a
 * little past the viewBox; overflow is visible. INK_WOBBLE (not sticker) so
 * floppy tips aren't clipped on the light photo.
 */

/** Shared white fur brim under Santa and elf hats — nearly full viewBox width. */
function FurBrim() {
  return (
    <InkShape
      d="M4 64 Q50 54 96 64 Q98 78 88 80 Q50 74 12 80 Q2 76 4 64 Z"
      paint={PALETTE.white}
      light={[-1, -0.8]}
      weight={INK.medium}
    />
  )
}

/** Santa's hat: wide white brim, red cone flopping left to a white pom. */
function SantaHatArt() {
  return (
    <>
      <InkShape d="M18 70 Q22 36 8 12 Q36 16 52 6 Q78 24 82 70 Z" paint={PALETTE.red} light={[-2.5, -2]} />
      <FurBrim />
    </>
  )
}

/** The pom on the floppy tip, swinging from where the cone folds. */
function SantaPom() {
  return (
    <DressMove move="swing" pivot={[18, 15]}>
      <InkFlat d={ellipsePath(8, 10, 7.5, 7.5)} paint={PALETTE.white} />
    </DressMove>
  )
}

/** Elf hat: wide white brim, long green cone flopping right to a gold bell. */
function ElfHatArt() {
  return (
    <>
      <InkShape d="M18 70 Q30 32 88 4 Q98 10 84 28 Q70 42 82 70 Z" paint={PALETTE.green} light={[-2, -1.5]} />
      <FurBrim />
    </>
  )
}

/** The bell on the elf hat's tip, with its slot, jingling now and then. */
function ElfBell() {
  return (
    <DressMove move="jingle" pivot={[89, 2]}>
      <InkFlat d={ellipsePath(92, 6, 6, 6)} paint={PALETTE.gold} />
      <InkLine d="M88.6 8 H95.4" />
      <path d={`${ellipsePath(88.6, 8, 0.9, 0.9)} ${ellipsePath(95.4, 8, 0.9, 0.9)}`} fill={INK.color} />
    </DressMove>
  )
}

/** Knit winter beanie: wide blue dome, folded white cuff with rib lines, a soft pom. */
function BeanieHatArt() {
  return (
    <>
      <InkShape d="M6 62 Q4 20 50 10 Q96 20 94 62 Z" paint={PALETTE.blue} light={[-2.5, -2]} />
      <InkLine d="M20 34 Q50 26 80 34" width={INK.detail} />
      <InkLine d="M16 46 Q50 38 84 46" width={INK.detail} />
      <InkShape d="M4 58 Q50 48 96 58 L96 78 Q50 70 4 78 Z" paint={PALETTE.white} light={[-1, -0.6]} weight={INK.medium} />
      <InkLine d="M18 56 V76 M32 54 V75 M50 52 V74 M68 54 V75 M82 56 V76" width={INK.detail} />
      <InkFlat d={ellipsePath(50, 8, 7, 6)} paint={PALETTE.white} />
    </>
  )
}

/** Reindeer headband: a red band with branching antlers and two furry ears. */
function ReindeerArt() {
  return (
    <>
      <InkStroke d="M30 68 C28 52 24 38 18 20 M23 42 C16 38 11 31 9 24 M20 30 C25 24 29 19 31 12" color={PALETTE.wood.base} width={4.5} />
      <InkStroke d="M70 68 C72 52 76 38 82 20 M77 42 C84 38 89 31 91 24 M80 30 C75 24 71 19 69 12" color={PALETTE.wood.base} width={4.5} />
      <InkShape d="M24 70 C15 68 6 62 1 52 C11 51 20 56 28 63 Z" paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M76 70 C85 68 94 62 99 52 C89 51 80 56 72 63 Z" paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M8 55 Q16 58 22 64 M92 55 Q84 58 78 64" width={INK.detail} />
      <InkShape d="M6 72 Q50 58 94 72 L94 80 Q50 66 6 80 Z" paint={PALETTE.red} light={[-1, -0.8]} weight={INK.medium} />
    </>
  )
}

/** Trapper hat (ushanka): a brown crown, a fur front turned up, fur ear flaps hanging past the brim over the ears. */
function TrapperHatArt() {
  return (
    <>
      <InkShape d="M4 56 Q0 84 6 106 Q13 112 20 106 Q22 84 20 58 Z" paint={PALETTE.bone} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M96 56 Q100 84 94 106 Q87 112 80 106 Q78 84 80 58 Z" paint={PALETTE.bone} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M9 70 q3 4 0 8 M9 88 q3 4 0 8 M91 70 q-3 4 0 8 M91 88 q-3 4 0 8" width={INK.detail} />
      <InkShape d="M14 60 Q12 16 50 12 Q88 16 86 60 Z" paint={PALETTE.wood} light={[-2.5, -2]} />
      <InkLine d="M50 13 V44 M30 20 Q36 32 34 46 M70 20 Q64 32 66 46" width={INK.detail} />
      <InkShape d="M5 50 Q50 38 95 50 Q99 64 95 78 Q50 68 5 78 Q1 64 5 50 Z" paint={PALETTE.bone} light={[-1, -0.8]} weight={INK.medium} />
      <InkLine d="M16 54 q3 5 0 10 M32 50 q3 5 0 10 M50 48 q3 5 0 10 M68 50 q3 5 0 10 M84 54 q3 5 0 10" width={INK.detail} />
    </>
  )
}

/** Christmas tree hat: three green tiers with ornaments, a gold star on top, a red band. */
const TREE_ORNAMENTS: [number, number, Paint][] = [
  [32, 56, PALETTE.red],
  [52, 60, PALETTE.gold],
  [70, 55, PALETTE.blue],
  [40, 40, PALETTE.blue],
  [60, 40, PALETTE.red],
  [50, 25, PALETTE.gold],
]

function TreeHatArt() {
  return (
    <>
      <InkShape d="M12 64 L50 26 L88 64 Q50 70 12 64 Z" paint={PALETTE.green} light={[-2, -1.5]} />
      <InkShape d="M22 46 L50 14 L78 46 Q50 52 22 46 Z" paint={PALETTE.green} light={[-1.8, -1.4]} />
      <InkShape d="M32 30 L50 9 L68 30 Q50 35 32 30 Z" paint={PALETTE.green} light={[-1.5, -1.2]} />
      {TREE_ORNAMENTS.map(([x, y, paint]) => (
        <InkShape key={`${x}-${y}`} d={ellipsePath(x, y, 3, 3)} paint={paint} light={[-0.6, -0.6]} weight={INK.detail} />
      ))}
      <InkShape d={starPath(50, 8, 7.5, 3.2)} paint={PALETTE.gold} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M6 64 Q50 56 94 64 L94 78 Q50 70 6 78 Z" paint={PALETTE.red} light={[-1, -0.8]} weight={INK.medium} />
      <InkStroke d="M7 71 Q50 63 93 71" color={PALETTE.gold.base} width={1.8} />
    </>
  )
}

/** Viking helmet: a steel dome with a ridge, curved horns, a leather band with gold rivets. */
function VikingHelmetArt() {
  return (
    <>
      <InkShape d="M18 54 Q4 50 2 34 Q1 22 8 12 Q8 30 14 38 Q20 44 28 46 Z" paint={PALETTE.bone} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M82 54 Q96 50 98 34 Q99 22 92 12 Q92 30 86 38 Q80 44 72 46 Z" paint={PALETTE.bone} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M14 64 Q12 20 50 16 Q88 20 86 64 Z" paint={PALETTE.steel} light={[-2.5, -2]} />
      <InkLine d="M50 17 V58" width={INK.medium} />
      <InkShape d="M8 60 Q50 52 92 60 L92 76 Q50 68 8 76 Z" paint={PALETTE.wood} light={[-1, -0.8]} weight={INK.medium} />
      <InkFlat
        d={[[18, 67], [34, 64.5], [50, 64], [66, 64.5], [82, 67]].map(([x, y]) => ellipsePath(x, y, 1.8, 1.8)).join(' ')}
        paint={PALETTE.gold}
      />
    </>
  )
}

/** Pirate tricorn: black, gold-edged brim turned up at both sides, skull and crossbones. */
function PirateHatArt() {
  return (
    <>
      <InkShape d="M20 64 Q20 22 50 18 Q80 22 80 64 Z" paint={PALETTE.coal} light={[-2.5, -2]} />
      <InkShape
        d="M0 56 Q4 40 16 44 Q30 58 50 58 Q70 58 84 44 Q96 40 100 56 Q96 74 82 78 Q50 70 18 78 Q4 74 0 56 Z"
        paint={PALETTE.coal}
        light={[-1.5, -1]}
        weight={INK.outline}
      />
      <InkStroke d="M2 55 Q5 44 15 46 Q30 60 50 60 Q70 60 85 46 Q95 44 98 55" color={PALETTE.gold.base} width={2.4} />
      <InkStroke d="M36 34 L64 52 M64 34 L36 52" color={PALETTE.white.base} width={3} />
      <InkShape d="M42 33 Q42 24 50 24 Q58 24 58 33 Q58 37 55 38 L55 42 L45 42 L45 38 Q42 37 42 33 Z" paint={PALETTE.white} light={[-0.6, -0.5]} weight={INK.medium} />
      <InkFlat d={`${ellipsePath(46.8, 32, 2, 2.2)} ${ellipsePath(53.2, 32, 2, 2.2)}`} paint={PALETTE.coal} />
    </>
  )
}

/**
 * Wizard hat: a cone that rises from a base as wide as his hair, leaning
 * right (over the hair's swoop on that side) and folding over at the tip; a gold band, stars and a moon; a wide, floppy brim that
 * covers the temples, its ends drooping.
 */
function WizardHatArt() {
  return (
    <>
      <InkShape
        d="M16 66 Q28 52 36 34 Q42 20 52 13 Q62 6 74 9 Q82 12 86 20 Q77 15 70 19 Q72 30 77 40 Q82 52 86 66 Z"
        paint={PALETTE.magenta}
        light={[-2.5, -2]}
      />
      <InkShape d="M19.5 58.5 Q50 53 82 58.5 L86 66 Q50 61 16 66 Z" paint={PALETTE.gold} light={[-0.8, -0.5]} weight={INK.medium} />
      <InkShape
        d="M1 73 Q-1 64 8 62.5 Q30 60 50 60 Q70 60 92 62.5 Q101 64 99 73 Q96 70 90 70 Q70 79 50 79 Q30 79 10 70 Q4 70 1 73 Z"
        paint={PALETTE.magenta}
        light={[-1.5, -1]}
        weight={INK.outline}
      />
      <InkFlat d={`${starPath(38, 46, 4, 1.7)} ${starPath(60, 30, 3, 1.3)} ${starPath(70, 48, 3, 1.3)}`} paint={PALETTE.gold} />
      <InkFlat d={`${ellipsePath(49, 25, 3.6, 3.6)} ${ellipsePath(50.6, 23.8, 3, 3)}`} paint={PALETTE.gold} />
    </>
  )
}

/**
 * Top hat: a tall crown with a slight waist that flares at the top, a red
 * band, and a flat brim curled up at both ends with a dip at the front.
 * The crown's base is as wide as his hair above the brim.
 */
function TopHatArt() {
  return (
    <>
      <InkShape d="M21 66 Q25 42 18 18 L82 18 Q75 42 79 66 Z" paint={PALETTE.coal} light={[-2.5, -2]} />
      <InkShape d={ellipsePath(50, 18, 32, 4.5)} paint={PALETTE.coal} light={[-1, -0.8]} weight={INK.medium} />
      <InkShape d="M23.4 50 Q50 47 76.6 50 L78.2 62 Q50 59 21.8 62 Z" paint={PALETTE.red} light={[-0.8, -0.5]} weight={INK.medium} />
      <InkShape
        d="M4 64 Q1 57 7 55 Q12 62 26 63.5 Q50 65 74 63.5 Q88 62 93 55 Q99 57 96 64 Q90 77 50 78 Q10 77 4 64 Z"
        paint={PALETTE.coal}
        light={[-1, -0.6]}
        weight={INK.outline}
      />
    </>
  )
}

/** The tree hat's sparkles: a glint on each ornament and one on the star, each on its own clock. */
function TreeSparkles() {
  return (
    <>
      {TREE_ORNAMENTS.map(([x, y], i) => (
        <DressMove key={`${x}-${y}`} move="twinkle" delay={i * 0.55} period={2.2 + (i % 3) * 0.4}>
          <path d={sparklePath(x - 0.8, y - 0.8, 1.7)} fill={PALETTE.white.base} />
        </DressMove>
      ))}
      {/* On the star's middle, small enough that its points stay inside the star's. */}
      <DressMove move="glint" pivot={[50, 8]} period={3.2}>
        <path d={sparklePath(50, 8, 3.1)} fill={PALETTE.white.base} />
      </DressMove>
    </>
  )
}

/** The parts of a hat that move, drawn over it outside the wobble (components/illustration/DressMove.tsx). */
const BRIM_HAT_MOVING: Partial<Record<BrimHatId, () => ReactNode>> = {
  santa: SantaPom,
  elf: ElfBell,
  tree: TreeSparkles,
}

/** Each brim hat's drawing, by id. */
const BRIM_HAT_ART: Record<BrimHatId, () => ReactNode> = {
  santa: SantaHatArt,
  elf: ElfHatArt,
  winter: BeanieHatArt,
  reindeer: ReindeerArt,
  trapper: TrapperHatArt,
  tree: TreeHatArt,
  'viking-helmet': VikingHelmetArt,
  pirate: PirateHatArt,
  wizard: WizardHatArt,
  'top-hat': TopHatArt,
}

/** The 100×80 fit band every hat is drawn in. */
const HAT_VIEW_BOX = '0 0 100 80'

/**
 * A tile shows the whole drawing above its label: a hat with parts hanging below the
 * band (the trapper's ear flaps) gets a taller box, so the tile scales it down to fit.
 */
const TILE_VIEW_BOX: Partial<Record<BrimHatId, string>> = {
  trapper: '0 0 100 114',
}

/**
 * Hat SVG shell. Overlay hats sit on the light photo, so they use INK_WOBBLE
 * (not the dark-bg sticker rim, which also clipped tips). viewBox is the
 * 100×80 fit band; overflow visible for floppy tips and bells.
 */
function HatSvg({ id, viewBox = HAT_VIEW_BOX, className }: { id: BrimHatId; className?: string; viewBox?: string }) {
  const Art = BRIM_HAT_ART[id]
  const Moving = BRIM_HAT_MOVING[id]
  return (
    <InkSvg viewBox={viewBox} overflow="visible" className={className} moving={Moving && <Moving />}>
      <Art />
    </InkSvg>
  )
}

/** A worn winter hat as an ink SVG (overlay on the photo). */
export function WinterHatArt({ id, className = '' }: { id: BrimHatId; className?: string }) {
  return <HatSvg id={id} className={className} />
}

/** Ink icon for a picker tile: a brim hat (None is TileMarks' NoneTileArt). */
export function WinterHatTileArt({ id, className = '' }: { id: BrimHatId; className?: string }) {
  return <HatSvg id={id} className={className} viewBox={TILE_VIEW_BOX[id]} />
}
