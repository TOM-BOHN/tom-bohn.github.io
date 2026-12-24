'use client'

import { onDemand } from '@/lib/onDemand'

/** Disco's visuals and their CSS, downloaded when a party starts (StarfieldEffects). */
export const discoParty = onDemand(() => import('./DiscoParty'))

/** The bio-picture dress-up, its drawings and their CSS, downloaded when the photo can be dressed (PhotoDressSlot). */
export const photoDress = onDemand(() => import('./PhotoDress'))
