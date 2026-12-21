import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// Motion: eased (Lenis) wheel scrolling and photographs that drift at their own speed (after https://fluid.glass/),
// and the client prototype's reveals on entry, which never hide anything at rest (useReveal).
// Nothing moves, and scrolling stays native, for people who ask for reduced motion, until they press the home page's
// Play animations button (playMotion), as in the prototype.

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () =>
  typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-ok')

/** The prototype's Play animations: html.motion-ok lifts the still-page rule in site.css, and the reveals start. */
export function playMotion() {
  document.documentElement.classList.add('motion-ok')
  dispatchEvent(new Event('motion-ok'))
}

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
  // a copied .in would replay its entry keyframe in the copy
  ghost.querySelectorAll('.in').forEach((el) => el.classList.remove('in'))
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

/**
 * Site-wide scroll motion, re-run on every page:
 * [data-speed="0.1"] elements drift against the scroll (positive is slower than the page).
 * Entry reveals (headings, blocks, hairlines) are in useReveal.
 */
export function useFluidMotion(dep: unknown) {
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
        const d = Number(el.dataset.speed) * 100
        gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    })
    // Late images change the page height; measure again once they have settled.
    const t = setTimeout(() => ScrollTrigger.refresh(), 800)
    return () => {
      clearTimeout(t)
      ctx.revert()
    }
  }, [dep])
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Wraps each word of a text-only heading in a clip and a riser (.w > span); returns a function that puts the text back. */
function splitWords(el: HTMLElement) {
  const original = [...el.childNodes]
  const words = (el.textContent ?? '').trim().split(/\s+/)
  const spans = words.map((w, i) => {
    const clip = Object.assign(document.createElement('span'), { className: 'w' })
    clip.style.setProperty('--wi', String(i))
    clip.append(Object.assign(document.createElement('span'), { textContent: w }))
    return clip
  })
  el.replaceChildren(...spans.flatMap((s, i) => (i ? [document.createTextNode(' '), s] : [s])))
  return () => el.replaceChildren(...original)
}

/**
 * Reveal on entry, after the client's prototype. Nothing is hidden at rest: every element's resting style is its
 * finished state. When an element first enters the screen it gets .in, and a CSS keyframe runs from hidden to
 * visible (site.css), so fast scrollers, crawlers and failed scripts always see the content.
 * - [data-reveal]: fades up; children of a [data-stagger] parent follow one another 0.08s apart;
 * - h1 and h2 in the page, and [data-split]: words rise from a clipped line, 42ms apart;
 * - [data-draw]: hairlines draw from the left.
 */
export function useReveal(dep: unknown) {
  const [played, setPlayed] = useState(0)
  useEffect(() => {
    const on = () => setPlayed((n) => n + 1)
    addEventListener('motion-ok', on)
    return () => removeEventListener('motion-ok', on)
  }, [])
  useEffect(() => {
    if (reducedMotion()) return
    const restores: (() => void)[] = []
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal], .rv, .clip, [data-draw], main :is(h1, h2), [data-split]')].filter((el) => {
      if (!el.matches(':is(h1, h2), [data-split]') || el.matches('[data-reveal], .rv, .clip, [data-draw]')) return true
      // headings with markup inside (links, line breaks) are left alone
      if (el.children.length || !el.textContent?.trim() || el.closest('[data-no-lines]')) return false
      const restore = splitWords(el)
      restores.push(restore)
      // put the plain text back once the last word has risen
      el.lastElementChild?.firstElementChild?.addEventListener('animationend', restore, { once: true })
      return true
    })
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    })
    for (const el of els) {
      const parent = el.parentElement?.closest('[data-stagger]')
      if (parent && el.matches('[data-reveal]')) el.style.setProperty('--d', `${[...parent.querySelectorAll('[data-reveal]')].indexOf(el) * 80}ms`)
      io.observe(el)
    }
    return () => {
      io.disconnect()
      restores.forEach((r) => r())
    }
  }, [dep, played])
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
