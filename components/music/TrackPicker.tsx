'use client'

import { FaShuffle } from 'react-icons/fa6'
import type { MusicTrack } from '@/lib/playlists'

interface TrackPickerProps {
  tracks: MusicTrack[]
  /** The current track, or null while the client is still picking one. */
  index: number | null
  onSelect: (index: number) => void
  onShuffle: () => void
  /** Each place styles the controls its own way. */
  selectClassName: string
  buttonClassName: string
}

/** Track dropdown plus a shuffle button, shared by Vibe Tunes and the DJ stand. */
export function TrackPicker({ tracks, index, onSelect, onShuffle, selectClassName, buttonClassName }: TrackPickerProps) {
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Choose a track"
        value={index ?? ''}
        disabled={index === null}
        onChange={(e) => onSelect(Number(e.target.value))}
        className={`${selectClassName} min-w-0 flex-1 truncate`}
      >
        {index === null && <option value="">Picking a track…</option>}
        {tracks.map((t, i) => (
          <option key={t.id} value={i}>
            {t.title}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onShuffle}
        disabled={index === null || tracks.length < 2}
        className={`${buttonClassName} flex shrink-0 items-center justify-center disabled:opacity-50`}
        aria-label="Shuffle to a random track"
        title="Shuffle"
      >
        <FaShuffle aria-hidden="true" />
      </button>
    </div>
  )
}
