import { INK, InkFlat, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'
import { Eye, Mouth } from './StandCrew'

/**
 * Winter's elf without its arms and legs, in StandCrew's 60 × 84 box: face,
 * pointy ears, green tunic and a flopped hat with a gold bell. Each elf adds
 * the limbs its own moves need (the stand's dancer in WinterFriends.tsx, the
 * parachuting elves in Elves.tsx).
 */
export function ElfBody() {
  const tunic = PALETTE.green
  const skin = PALETTE.peach
  return (
    <>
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
