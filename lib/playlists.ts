import musicData from '@/data/music.json'

/** One SoundCloud track in data/music.json. */
export interface MusicTrack {
  id: string
  title: string
  artist: string
  /** Track URL handed to the SoundCloud widget (permalink or api.soundcloud.com/tracks/<id>). */
  url: string
  /** Public SoundCloud page for the "open on SoundCloud" link. */
  link: string
}

/** Playlist ids in data/music.json: `vibe` (Xanga Vibe Tunes), `disco` and `winter` (the DJ stand, by Disco season). */
export type PlaylistId = keyof typeof musicData.playlists

/** A playlist's tracks (client-safe: the JSON is bundled, no file reads). */
export const getPlaylist = (id: PlaylistId): MusicTrack[] => musicData.playlists[id].tracks

/** A random track index, never `exclude` (the current track) when there's another to pick. */
export function randomTrackIndex(length: number, exclude?: number): number {
  if (length <= 1) return 0
  const next = Math.floor(Math.random() * (length - 1))
  return exclude === undefined ? Math.floor(Math.random() * length) : next >= exclude ? next + 1 : next
}

/**
 * The SoundCloud player's accent (play button, progress). The embed takes a
 * hex color in its URL, not a CSS variable, so it can't follow the theme:
 * keep it close to the site's --accent-orange (#fc7d0b).
 */
const SOUNDCLOUD_ACCENT = '#ff6b00'

/** The SoundCloud embed URL for a track, in the site's orange, without the related/comment clutter. */
export function soundCloudEmbedSrc(trackUrl: string, { autoPlay = false } = {}): string {
  const params = new URLSearchParams({
    url: trackUrl,
    color: SOUNDCLOUD_ACCENT,
    auto_play: String(autoPlay),
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: 'false',
  })
  return `https://w.soundcloud.com/player/?${params.toString()}`
}
