import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'

// Motion rules from the brief: position and opacity only, ease out, play once,
// never take over scrolling, and nothing moves for people who ask for reduced motion.

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, Flip)
export { gsap, ScrollTrigger, Flip }

export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Scroll reveal: elements with data-reveal rise 24px and fade in once as they enter.
 * Children of a [data-stagger] parent follow one another 0.08s apart. CSS does the moving;
 * content stays visible when scripts are off.
 */
export function useReveal(dep: unknown) {
  useEffect(() => {
    if (reducedMotion()) return
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    for (const el of els) {
      const parent = el.parentElement?.closest('[data-stagger]')
      if (parent) el.style.setProperty('--i', String([...parent.querySelectorAll('[data-reveal]')].indexOf(el)))
      el.classList.add('will-reveal')
      io.observe(el)
    }
    return () => io.disconnect()
  }, [dep])
}

/** Scoped GSAP setup; reverted when the component unmounts. Skipped for reduced motion. */
export function useGsap(ref: RefObject<HTMLElement | null>, setup: (el: HTMLElement) => void, deps: unknown[] = []) {
  useIsoLayoutEffect(() => {
    if (!ref.current || reducedMotion()) return
    const ctx = gsap.context(() => setup(ref.current!), ref)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/** Counts a number up from zero once it scrolls into view (1.2s). Returns the text to show. */
export function useCountUp(value: number, decimals = 0) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(value.toFixed(decimals))
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    setShown((0).toFixed(decimals))
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const step = (t: number) => {
        const k = Math.min(1, (t - start) / 1200)
        setShown((value * (1 - (1 - k) ** 3)).toFixed(decimals))
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [value, decimals])
  return [ref, shown] as const
}
