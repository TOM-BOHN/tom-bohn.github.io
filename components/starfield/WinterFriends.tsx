'use client'

import { INK, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import { Eye, Limb, Mouth, StandCrew, type CrewMember } from './StandCrew'

/* The Winter season's stand crew (the Holiday friends party light), drawn in the
   site's ink style (components/illustration/ink.tsx) on the same frame as
   the Aliens (StandCrew: a 60 × 84 box, feet on the stand at y 76–80): an
   elf, a snowman, a reindeer and a chimney. Moves: app/winter.css, reusing
   the crew's keyframes in app/aliens.css.

   Every InkShape adds two textures under the wobble filter, which redraws
   while a character dances: parts of one paint share a shape, and the
   smallest parts are InkFlat. */

/** The elf: green tunic, a long pointed hat with a gold bell, pointy ears and curly red shoes. Hops and kicks. */
function Elf() {
  const tunic = PALETTE.green
  const skin = PALETTE.peach
  return (
    <>
      <Limb d="M26 64 L24 76" paint={PALETTE.red} end="foot" className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M34 64 L36 76" paint={PALETTE.red} end="foot" className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M21 48 Q13 50 10 44" paint={tunic} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M39 48 Q47 50 50 44" paint={tunic} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      <InkShape d={`M15 33 L22 30 L21 37 Z M45 33 L38 30 L39 37 Z ${ellipsePath(30, 35, 9, 9)}`} paint={skin} light={[-2, -2]} />
      <Eye cx={26.5} cy={34} r={2.4} />
      <Eye cx={33.5} cy={34} r={2.4} />
      <Mouth d="M26 39 Q30 44 34 39 Z" tongue={[30, 42, 1.6]} />
      {/* Tunic, flaring out to a zigzag hem, with a gold belt; and the hat, a
          long cone flopping over to the right (one green shape). */}
      <InkShape d="M22 44 L38 44 L43 66 L39 63 L35 67 L30 63 L25 67 L21 63 L17 66 Z M20 29 Q26 8 47 10 Q34 16 40 29 Z" paint={tunic} light={[-1.5, -1]}>
        <rect x="16" y="53" width="28" height="4" fill={PALETTE.gold.base} />
      </InkShape>
      <InkShape d="M19 29 Q30 25 41 29 L41 32 Q30 28 19 32 Z" paint={PALETTE.white} light={[-0.5, -0.5]} weight={INK.medium} />
      <InkFlat d={ellipsePath(48, 11, 3.2, 3.2)} paint={PALETTE.gold} />
    </>
  )
}

/** The snowman: three snowballs, a coal top hat, a carrot nose, a red scarf and twig arms. Sways and waves. */
function Snowman() {
  const snow = PALETTE.white
  const twig = PALETTE.wood
  return (
    <>
      <Limb d="M19 49 Q11 46 7 39" paint={twig} end="hand" width={2} className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M41 49 Q49 46 53 39" paint={twig} end="hand" width={2} className="dj-alien-arm dj-alien-arm-right" />
      <InkShape d={ellipsePath(30, 66, 14, 12)} paint={snow} light={[-3, -2]} />
      <InkShape d={ellipsePath(30, 47, 11, 10)} paint={snow} light={[-2.5, -2]}>
        <circle cx="30" cy="44" r="1.4" fill={INK.color} />
        <circle cx="30" cy="50" r="1.4" fill={INK.color} />
      </InkShape>
      <InkShape d={ellipsePath(30, 29, 9, 8.5)} paint={snow} light={[-2, -2]} />
      {/* Scarf: a band round the neck and a tail hanging down. */}
      <InkShape d="M21 36 Q30 41 39 36 L39 40 Q30 45 21 40 Z M34 40 L38 40 L40 50 L35 49 Z" paint={PALETTE.red} light={[-0.6, -0.6]} weight={INK.medium} />
      <circle cx="26.5" cy="27" r="1.6" fill={INK.color} />
      <circle cx="33.5" cy="27" r="1.6" fill={INK.color} />
      <InkFlat d="M29 30 L38 32 L29 33 Z" paint={PALETTE.orange} />
      <InkLine d="M26 35 q4 2.5 8 0" />
      {/* Top hat: brim and crown, with a red band. */}
      <InkShape d="M23 20 L24 8 L36 8 L37 20 Z M17 20 L43 20 L43 23 L17 23 Z" paint={PALETTE.coal} light={[-1, -0.5]}>
        <rect x="22" y="15" width="16" height="3" fill={PALETTE.red.base} />
      </InkShape>
    </>
  )
}

/** The reindeer: brown, with branching antlers, big ears, a cream belly and a shiny red nose. Bounces and shimmies. */
function Reindeer() {
  const fur = PALETTE.wood
  return (
    <>
      <Limb d="M25 66 L24 76" paint={fur} end="foot" width={4} className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M35 66 L36 76" paint={fur} end="foot" width={4} className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M19 50 Q11 50 8 44" paint={fur} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M41 50 Q49 50 52 44" paint={fur} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      {/* Antlers: two branching strokes. */}
      <InkStroke d="M24 24 Q19 16 21 7 M21.5 15 Q16 13 14 9" color={PALETTE.bone.base} width={2} />
      <InkStroke d="M36 24 Q41 16 39 7 M38.5 15 Q44 13 46 9" color={PALETTE.bone.base} width={2} />
      <InkShape d="M30 42 C42 42 45 52 44 60 C43 67 38 69 30 69 C22 69 17 67 16 60 C15 52 18 42 30 42 Z" paint={fur}>
        <ellipse cx="31" cy="58" rx="8" ry="8" fill={PALETTE.bone.base} stroke={INK.color} strokeWidth={INK.detail} />
      </InkShape>
      <InkShape d={`M16 28 Q11 24 12 21 Q18 22 21 27 Z M44 28 Q49 24 48 21 Q42 22 39 27 Z ${ellipsePath(30, 33, 10, 10)}`} paint={fur} light={[-2, -2]} />
      <InkShape d={ellipsePath(30, 39, 6, 4)} paint={PALETTE.bone} light={[-0.6, -0.6]} weight={INK.medium} />
      <Eye cx={26} cy={30} r={2.8} />
      <Eye cx={34} cy={30} r={2.8} />
      <InkFlat d={ellipsePath(30, 36.5, 3.2, 2.6)} paint={PALETTE.red} />
      <circle cx="29" cy="35.6" r="0.9" fill={INK.glint} />
      <InkLine d="M27 41 q3 2 6 0" />
    </>
  )
}

/** The chimney's smoke: two puffs rising up and to the right from (x, y), which is also where they swell from. */
const SMOKE = { x: 33, y: 18 }
const SMOKE_PUFFS = `${ellipsePath(SMOKE.x, SMOKE.y, 4, 3.4)} ${ellipsePath(SMOKE.x + 5, SMOKE.y - 8, 5, 4.2)}`

/** Brick courses on the chimney's front: [y of the mortar line, x offset of its joints]. */
const BRICK_ROWS = [
  [42, 0],
  [49, 5],
  [56, 0],
  [63, 5],
] as const

/** The chimney: a brick stack with a snow-capped top, a happy face and puffs of smoke. Hops and flexes, puffing twice a beat. */
function Chimney() {
  const brick = PALETTE.red
  return (
    <>
      <Limb d="M24 69 L23 76" paint={PALETTE.coal} end="foot" className="dj-alien-leg dj-alien-leg-left" />
      <Limb d="M36 69 L37 76" paint={PALETTE.coal} end="foot" className="dj-alien-leg dj-alien-leg-right" />
      <Limb d="M17 50 Q10 49 8 43" paint={brick} end="hand" className="dj-alien-arm dj-alien-arm-left" />
      <Limb d="M43 50 Q50 49 52 43" paint={brick} end="hand" className="dj-alien-arm dj-alien-arm-right" />
      {/* Smoke rising from the top (it drifts up and thins out twice a beat, app/winter.css). */}
      <g className="dj-chimney-smoke" style={{ transformOrigin: `${SMOKE.x}px ${SMOKE.y}px` }}>
        <InkShape d={SMOKE_PUFFS} paint={PALETTE.steel} light={[-1, -1]} weight={INK.detail} />
      </g>
      {/* The stack, under a wider rim, with snow piled on the rim. */}
      <InkShape d="M17 34 L43 34 L43 69 L17 69 Z M14 28 L46 28 L46 34 L14 34 Z" paint={brick} light={[-2.5, -1]}>
        {BRICK_ROWS.map(([y, offset]) => (
          <path
            key={y}
            d={`M17 ${y} H43 ${[0, 1, 2].map((i) => `M${21 + offset + i * 9} ${y} V${y + 7}`).join(' ')}`}
            stroke={PALETTE.bone.shade}
            strokeWidth="1"
          />
        ))}
      </InkShape>
      <InkShape d="M13 29 Q15 22 21 24 Q25 20 30 23 Q35 20 40 24 Q46 22 47 29 Z" paint={PALETTE.white} light={[-0.8, -0.8]} weight={INK.medium} />
      <Eye cx={25} cy={45} r={3} />
      <Eye cx={35} cy={45} r={3} />
      <Mouth d="M24 52 Q30 60 36 52 Z" tongue={[30, 56, 2]} />
    </>
  )
}

/** The winter crew, each with two of the crew's moves (app/aliens.css). */
const FRIENDS: readonly CrewMember[] = [
  { id: 'elf', Art: Elf, routine: [{ id: 'bounce', beat: 1 }, { id: 'kick', beat: 1.2 }] },
  { id: 'snowman', Art: Snowman, routine: [{ id: 'sway', beat: 1.6 }, { id: 'wave', beat: 1.2 }] },
  { id: 'reindeer', Art: Reindeer, routine: [{ id: 'bounce', beat: 1 }, { id: 'shimmy', beat: 1 }] },
  { id: 'chimney', Art: Chimney, routine: [{ id: 'hop-wave', beat: 1.2 }, { id: 'flex', beat: 1.2 }] },
]

/** The elf, the snowman, the reindeer and the chimney dancing along the DJ stand's top edge. */
export const StandFriends = () => <StandCrew crew={FRIENDS} />
