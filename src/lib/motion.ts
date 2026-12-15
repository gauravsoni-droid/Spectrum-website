import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// Motion after https://fluid.glass/: eased (Lenis) wheel scrolling, headings that rise line by line,
// hairlines that draw in and photographs that drift at their own speed.
// Nothing moves, and scrolling stays native, for people who ask for reduced motion.

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The page's Lenis instance, null until started (and always null with reduced motion). */
export let lenis: Lenis | null = null

/** Eased wheel scrolling, driven by GSAP's ticker so ScrollTrigger stays in step. Touch scrolling stays native. */
export function startSmoothScroll() {
  if (lenis || reducedMotion()) return
  lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

/**
 * Fluid Glass's page change, in two halves around the router's render.
 * pageLeave: a still copy of the old page is left behind the new one and dims to half.
 * pageEnter: the new page rises from below the screen (1s) and grows from 80% (90% on phones) to full size.
 */
export function pageLeave() {
  const page = document.querySelector<HTMLElement>('.page')
  if (!page || reducedMotion()) return
  document.querySelector('.page-ghost')?.remove()
  const ghost = page.cloneNode(true) as HTMLElement
  ghost.className = 'page-ghost'
  ghost.inert = true
  ghost.setAttribute('aria-hidden', 'true')
  ghost.style.top = `${-scrollY}px`
  // no duplicate ids (getElementById would find the copy first) and no second video download
  ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  ghost.querySelectorAll('video').forEach((el) => el.remove())
  document.body.prepend(ghost)
  gsap.to(ghost, { opacity: 0.5, duration: 1.3 })
}

export function pageEnter() {
  const page = document.querySelector<HTMLElement>('.page')
  const ghost = document.querySelector('.page-ghost')
  if (!page || !ghost) return
  const ease = 'power3.inOut'
  gsap.set(page, { transformOrigin: `50% ${innerHeight / 2}px` })
  gsap.fromTo(page, { y: innerHeight }, { y: 0, duration: 1, ease })
  gsap.fromTo(page, { scale: innerWidth < 768 ? 0.9 : 0.8 }, {
    scale: 1, delay: 0.3, duration: 1, ease,
    onComplete: () => {
      ghost.remove()
      gsap.set(page, { clearProps: 'all' })
      // scroll triggers were measured while the page was moved; measure again
      ScrollTrigger.refresh()
    },
  })
}

/** Wraps each rendered line of a text-only heading in a mask; returns a function that puts the original text back. */
function splitLines(el: HTMLElement) {
  const original = [...el.childNodes]
  const words = (el.textContent ?? '').trim().split(/\s+/)
  const spans = words.map((w) => Object.assign(document.createElement('span'), { textContent: w }))
  el.replaceChildren(...spans.flatMap((s, i) => (i ? [document.createTextNode(' '), s] : [s])))
  const lines: string[][] = []
  let top = -1
  for (const s of spans) {
    if (s.offsetTop !== top) lines.push([])
    top = s.offsetTop
    lines[lines.length - 1].push(s.textContent!)
  }
  el.replaceChildren(
    ...lines.map((l) => {
      const mask = Object.assign(document.createElement('span'), { className: 'ln' })
      mask.append(Object.assign(document.createElement('span'), { textContent: l.join(' ') }))
      return mask
    }),
  )
  el.setAttribute('aria-label', words.join(' '))
  return () => {
    el.replaceChildren(...original)
    el.removeAttribute('aria-label')
  }
}

/**
 * Site-wide scroll motion, re-run on every page:
 * - h1 and h2 in the page (and anything with data-lines) rise line by line from a mask as they enter;
 * - [data-draw] hairlines draw from the left;
 * - [data-speed="0.1"] elements drift against the scroll (positive is slower than the page).
 */
export function useFluidMotion(dep: unknown) {
  useEffect(() => {
    if (reducedMotion()) return
    const restores: (() => void)[] = []
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>('main :is(h1, h2), [data-lines]').forEach((el) => {
        if (el.children.length || !el.textContent?.trim() || el.closest('[data-no-lines]')) return
        const restore = splitLines(el)
        restores.push(restore)
        gsap.from(el.querySelectorAll('.ln > span'), {
          yPercent: 115,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onComplete: restore,
        })
      })
      document.querySelectorAll<HTMLElement>('[data-draw]').forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: '0 50%', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 95%', once: true } })
      })
      document.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
        const d = Number(el.dataset.speed) * 100
        gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      // Fluid's footer: its contents come in at half speed (from -50%), so the page seems to slide away off a footer
      // lying beneath it, and to be pulled back down over it when scrolling up
      const foot = document.querySelector('.page .footer')
      if (foot) gsap.fromTo(foot.querySelector('.footer__reveal'), { yPercent: -50 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: foot, start: 'top bottom', end: 'bottom bottom', scrub: true } })
    })
    // Late images change the page height; measure again once they have settled.
    const t = setTimeout(() => ScrollTrigger.refresh(), 800)
    return () => {
      clearTimeout(t)
      ctx.revert()
      restores.forEach((r) => r())
    }
  }, [dep])
}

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
