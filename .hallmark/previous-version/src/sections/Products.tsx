import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { products } from '../content'
import { gsap, MOTION } from '../motion'

export default function Products() {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const p = products[active]

  // Image wipes up and the text settles each time the product changes.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (!panel.current || !window.matchMedia(MOTION).matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.product-img', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out' })
      gsap.fromTo('.product-img img', { scale: 1.12 }, { scale: 1, duration: 1.2, ease: 'expo.out' })
      gsap.fromTo('[data-product-text]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05 })
    }, panel)
    return () => ctx.revert()
  }, [active])

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
    let next = active
    if (e.key in keys) next = (active + keys[e.key] + products.length) % products.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = products.length - 1
    else return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section id="products" className="section" aria-labelledby="products-title">
      <div className="container">
        <h2 id="products-title" className="max-w-[16ch]">Complete glass &amp; aluminium solutions.</h2>

        <div className="mt-16 grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div role="tablist" aria-label="Products" aria-orientation="vertical" className="tabs" onKeyDown={onKey}>
              {products.map((item, i) => (
                <button
                  key={item.id}
                  ref={(el) => { tabs.current[i] = el }}
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={i === active}
                  aria-controls="product-panel"
                  tabIndex={i === active ? 0 : -1}
                  className="tab"
                  onClick={() => setActive(i)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div ref={panel} id="product-panel" role="tabpanel" aria-labelledby={`tab-${p.id}`} className="panel-sticky grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="product-img frame aspect-[4/5]">
                <img key={p.image} src={p.image} alt={p.alt} width={1200} height={1500} loading="lazy" />
              </div>
              <div className="flex flex-col">
                <h3 data-product-text style={{ fontSize: 'var(--text-2xl)', fontWeight: 300, fontStretch: '125%', lineHeight: 1.1 }}>{p.name}</h3>
                {p.line && <p data-product-text className="mt-2 text-[color:var(--color-accent)]">{p.line}</p>}
                {p.text && <p data-product-text className="mt-5 ink-2">{p.text}</p>}
                {p.points.length > 0 && (
                  <ul data-product-text className="tick-list mt-6">
                    {p.points.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                )}
                {p.groups.map((g) => (
                  <div key={g.title} data-product-text className="mt-6 rule-top pt-4">
                    <p className="label">{g.title}</p>
                    <p className="mt-1 ink-2">{g.items.join(', ')}</p>
                  </div>
                ))}
                <a
                  data-product-text
                  className="link mt-8 self-start font-medium"
                  href="#contact"
                  onClick={() => window.dispatchEvent(new CustomEvent('enquire', { detail: p.name }))}
                >
                  Enquire about this product
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
