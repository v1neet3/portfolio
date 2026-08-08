import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

interface UseInViewOptions {
  threshold?: number
  rootMargin?: string
}

/**
 * IntersectionObserver-based visibility tracker, shared by the sitewide scroll-reveal
 * system, the off-screen 3D canvas gating, and the scroll-tilt transform system.
 *
 * - `hasEnteredView` is sticky: flips true the first time the element crosses the
 *   threshold and never resets — drives the "reveal once, don't re-trigger" animation.
 * - `isIntersecting` is live and keeps updating in both directions — drives pausing
 *   Three.js canvases (`frameloop="never"`) while their section is off-screen.
 * - `viewProgress` is live and continuous, independent of the IntersectionObserver
 *   thresholds above: -1 while the section is still below the viewport and approaching,
 *   0 when it's centered, +1 once it has scrolled fully past above. Driven by a
 *   rAF-throttled scroll/resize listener (not the observer, which only fires at
 *   threshold crossings and isn't fine-grained enough to drive a smooth transform).
 *   Feed it to `getScrollTiltStyle` for the sitewide 3D scroll-tilt effect.
 *
 * Pass an existing ref (e.g. one a section already uses for scroll-progress math) as
 * `externalRef` to observe that same node instead of creating a second one.
 */
export function useInView<T extends HTMLElement>(
  options: UseInViewOptions = {},
  externalRef?: RefObject<T | null>
) {
  const internalRef = useRef<T>(null)
  const ref = externalRef ?? internalRef
  const { threshold = 0.2, rootMargin = '0px' } = options
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasEnteredView, setHasEnteredView] = useState(false)
  const [viewProgress, setViewProgress] = useState(-1)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting)
        if (entry.isIntersecting) setHasEnteredView(true)
      },
      { threshold, rootMargin }
    )

    observer.observe(node)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threshold, rootMargin])

  useEffect(() => {
    let rafId = 0

    const computeProgress = () => {
      rafId = 0
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const viewportH = window.innerHeight || 1
      // Signed distance of the section's center from the viewport's center, normalized
      // by half the combined span — 0 at dead-center, ±1 once fully below/above.
      const denom = viewportH / 2 + rect.height / 2 || 1
      const raw = (rect.top + rect.height / 2 - viewportH / 2) / denom
      setViewProgress(Math.min(Math.max(raw, -1), 1))
    }

    const onScrollOrResize = () => {
      if (rafId) return
      rafId = requestAnimationFrame(computeProgress)
    }

    computeProgress()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)
    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId) cancelAnimationFrame(rafId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { ref, isIntersecting, hasEnteredView, viewProgress }
}

/**
 * Turns a `viewProgress` value (-1..1, see `useInView`) into the inline style for the
 * sitewide 3D scroll-tilt effect: sections tilt in from below, settle flat and full-size
 * at center, then tilt away and recede as they scroll past above. Uses the CSS
 * `perspective()` transform function (not a separate `perspective` property on an
 * ancestor) so each wrapped block carries its own 3D context independently.
 *
 * Intended to wrap a section's existing content block from the *outside* — apply this to
 * a new wrapper div, not to elements that already carry the one-shot `animate-fade-in-up`
 * reveal, so the two systems (continuous tilt vs. sticky one-time reveal) stay independent
 * instead of fighting over the same `transform`/`opacity` inline styles.
 */
export function getScrollTiltStyle(viewProgress: number): CSSProperties {
  const clamped = Math.min(Math.max(viewProgress, -1), 1)
  const abs = Math.abs(clamped)
  return {
    transform: `perspective(1400px) rotateX(${clamped * -9}deg) translateZ(${-abs * 70}px) translateY(${clamped * 16}px) scale(${1 - abs * 0.05})`,
    opacity: 1 - abs * 0.45,
    willChange: 'transform, opacity',
  }
}
