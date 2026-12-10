import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

/** Motion only runs for people who have not asked for reduced motion. */
export const MOTION = '(prefers-reduced-motion: no-preference)'
/** Pinned and horizontal choreography needs room; small screens get the plain stacked layout. */
export const WIDE_MOTION = '(prefers-reduced-motion: no-preference) and (min-width: 64rem)'

/**
 * Scoped GSAP setup for one section. Everything created inside `setup` is reverted on unmount,
 * and media-query branches clean themselves up when the query stops matching.
 */
export function useSectionMotion(ref: RefObject<HTMLElement | null>, setup: (mm: gsap.MatchMedia) => void) {
  useLayoutEffect(() => {
    if (!ref.current) return
    const mm = gsap.matchMedia(ref.current)
    setup(mm)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** Smooth wheel scrolling, driven by GSAP's ticker so scrubbed scenes stay in step. */
export function useSmoothScroll() {
  useLayoutEffect(() => {
    if (!window.matchMedia(MOTION).matches) return
    const lenis = new Lenis({ anchors: { offset: -72 }, lerp: 0.11 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}
