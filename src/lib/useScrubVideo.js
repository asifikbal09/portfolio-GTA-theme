import { useCallback, useEffect, useRef, useState } from 'react'

// Smooth scroll-scrubbed HTML5 video controller matching Rockstar's blob-backed fallback:
// 1. Fetches the MP4 into an in-memory Blob URL so seeking is 100% local (zero HTTP Range stalls).
// 2. Chains seeks via the video's `seeked` event + RAF so rapid scrolling never queues overlapping
//    seeks and always settles on the exact target frame.
// 3. Immediately seeks to the current scroll position once metadata/first frame is decoded.
export function useScrubVideo(videoRef, src, { enabled = true, scrubStart = 0, scrubEnd = 1 } = {}) {
  const [loaded, setLoaded] = useState({ src: null, url: null })
  const [readyUrl, setReadyUrl] = useState(null)
  const targetTimeRef = useRef(0)
  const progressRef = useRef(0)
  const rafRef = useRef(0)

  const blobSrc = enabled && src && loaded.src === src ? loaded.url : null
  const ready = Boolean(blobSrc && readyUrl === blobSrc)

  // Fetch MP4 into a local Blob URL so scrubbing never triggers network stalls
  useEffect(() => {
    if (!enabled || !src) return

    const controller = new AbortController()
    let objectUrl = null

    fetch(src, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.blob()
      })
      .then((blob) => {
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        setLoaded({ src, url: objectUrl })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          // Graceful fallback to direct URL if fetch/CORS fails
          setLoaded({ src, url: src })
        }
      })

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [src, enabled])

  const computeTargetTime = useCallback(
    (progress, duration) => {
      const span = Math.max(0.001, scrubEnd - scrubStart)
      const normalized = Math.max(0, Math.min(1, (progress - scrubStart) / span))
      return Math.min(Math.max(0, duration - 0.02), normalized * duration)
    },
    [scrubStart, scrubEnd],
  )

  const flushSeek = useCallback(() => {
    rafRef.current = 0
    const v = videoRef.current
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return
    const target = targetTimeRef.current
    if (!v.seeking && Math.abs(v.currentTime - target) > 0.008) {
      try {
        v.currentTime = target
      } catch {
        // Ignore seek before metadata is decoded
      }
    }
  }, [videoRef])

  const scheduleSeek = useCallback(
    (progress) => {
      progressRef.current = progress
      const v = videoRef.current
      if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return
      targetTimeRef.current = computeTargetTime(progress, v.duration)
      if (!v.seeking && !rafRef.current) {
        rafRef.current = requestAnimationFrame(flushSeek)
      }
    },
    [videoRef, computeTargetTime, flushSeek],
  )

  // Chain seeks cleanly on `seeked`, and snap to current scroll position once metadata loads
  useEffect(() => {
    const v = videoRef.current
    if (!v || !blobSrc) return

    const onLoadedMeta = () => {
      v.pause()
      if (Number.isFinite(v.duration) && v.duration > 0) {
        targetTimeRef.current = computeTargetTime(progressRef.current, v.duration)
        flushSeek()
      }
    }

    const onLoadedData = () => {
      setReadyUrl(blobSrc)
      flushSeek()
    }

    const onSeeked = () => {
      if (Math.abs(v.currentTime - targetTimeRef.current) > 0.008 && !rafRef.current) {
        rafRef.current = requestAnimationFrame(flushSeek)
      }
    }

    v.addEventListener('loadedmetadata', onLoadedMeta)
    v.addEventListener('loadeddata', onLoadedData)
    v.addEventListener('seeked', onSeeked)

    if (v.readyState >= 1) onLoadedMeta()
    if (v.readyState >= 2) onLoadedData()

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
      v.removeEventListener('loadedmetadata', onLoadedMeta)
      v.removeEventListener('loadeddata', onLoadedData)
      v.removeEventListener('seeked', onSeeked)
    }
  }, [videoRef, blobSrc, computeTargetTime, flushSeek])

  return {
    videoSrc: blobSrc,
    ready,
    scheduleSeek,
  }
}
