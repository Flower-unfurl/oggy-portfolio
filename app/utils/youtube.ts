const YOUTUBE_ID = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/

/** Link YouTube (watch, youtu.be, shorts, live, embed) -> URL nhúng; link khác trả về undefined. */
export function youtubeEmbedUrl(url: string | undefined): string | undefined {
  const id = url?.match(YOUTUBE_ID)?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : undefined
}
