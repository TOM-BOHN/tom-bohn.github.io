import { INK, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { FaceDrawing } from './shared'
import type { HatFaceArtId } from '@/lib/winterHatModel'

/* The face parts of hats (lib/winterHatModel.ts `face`), traced in card space. */

/** Earmuffs (a hat): fluffy red muffs over the ears on a steel band over the head. */
const earmuffs = {
  tileViewBox: '8 0 84 76',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M20.5 54 C18 22 30 4 48.5 4 C67 4 79 22 77 54" color={PALETTE.steel.base} width={2.6} />
      <InkShape d={ellipsePath(20.5, 60, 7, 8.5)} paint={PALETTE.red} light={[-1.2, -1.2]} />
      <InkShape d={ellipsePath(77, 60, 7, 8.5)} paint={PALETTE.red} light={[-1.2, -1.2]} />
      <InkLine d="M17 55 q2 -2 4 0 M18 63 q2 2 4 0 M74 55 q2 -2 4 0 M75 63 q2 2 4 0" width={INK.detail * 0.8} />
    </>
  ),
}


/** Elf ears (with the elf hat): pointed peach ears over his own, tips out and up. */
const elfEars = {
  tileViewBox: '6 37 88 40',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M25 66.8 C20 64.8 17.5 58.8 17 53.8 C15.5 49.8 12 44.8 8 39.8 C15 41.8 21 45.8 25.5 50.8 Z" paint={PALETTE.peach} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkShape d="M72.5 66.8 C77.5 64.8 80 58.8 80.5 53.8 C82 49.8 85.5 44.8 89.5 39.8 C82.5 41.8 76.5 45.8 72 50.8 Z" paint={PALETTE.peach} light={[-0.8, -0.8]} weight={INK.medium} />
      <InkLine d="M22.5 62.8 C20 58.8 19 53.8 15 47.8 M75 62.8 C77.5 58.8 78.5 53.8 82.5 47.8" width={INK.detail} />
    </>
  ),
}


export const HAT_FACE_ART: Record<HatFaceArtId, FaceDrawing> = {
  'elf-ears': elfEars,
  earmuffs,
}
