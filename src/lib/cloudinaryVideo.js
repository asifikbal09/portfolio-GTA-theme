// Builds Cloudinary scroll-scrubbed video renditions + matching first-frame posters
// from the canonical URLs in src/assets/hosted-media.json.
// - ac_none: drops audio track
// - ki_0.04 / ki_0.08: dense keyframes (every 1-2 frames at 24fps) for instant seeking
// - q_auto:good: crisp visual quality at compact download size
// - portrait mobile: chained ar_9:16,c_fill,g_auto so the 9:16 crop follows the subject
// - poster: exact first frame (so_0) of the same crop so nothing jumps when video takes over

function injectTransform(videoUrl, transform, ext = null) {
  const marker = '/video/upload/'
  const idx = videoUrl.indexOf(marker)
  if (idx === -1) return videoUrl
  const prefix = videoUrl.slice(0, idx + marker.length)
  let rest = videoUrl.slice(idx + marker.length)
  if (ext) {
    rest = rest.replace(/\.[a-z0-9]+$/i, `.${ext}`)
  }
  return `${prefix}${transform}/${rest}`
}

export function buildScrubVideoRenditions(videoUrl, { keyframeInterval = '0.08' } = {}) {
  const ki = `ki_${keyframeInterval}`
  return {
    desktop: {
      src: injectTransform(videoUrl, `ac_none,${ki},q_auto:good`),
      poster: injectTransform(videoUrl, 'so_0,q_auto:good', 'jpg'),
    },
    mobile: {
      src: injectTransform(videoUrl, `ar_9:16,c_fill,g_auto/w_720,ac_none,${ki},q_auto:good`),
      poster: injectTransform(videoUrl, 'ar_9:16,c_fill,g_auto/w_720,so_0,q_auto:good', 'jpg'),
    },
  }
}
