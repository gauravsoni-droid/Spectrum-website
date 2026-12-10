import { useEffect, useState, type FormEvent } from 'react'
import { company, enquiryTopics } from '../content'

type Status = { tone: 'idle' | 'ok' | 'error'; text: string }

export default function Contact() {
  const [product, setProduct] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status>({ tone: 'idle', text: '' })

  // "Enquire about this product" in the products section preselects the topic.
  useEffect(() => {
    const onEnquire = (e: Event) => setProduct((e as CustomEvent<string>).detail)
    window.addEventListener('enquire', onEnquire)
    return () => window.removeEventListener('enquire', onEnquire)
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const next: Record<string, string> = {}
    if (!String(data.get('name') ?? '').trim()) next.name = 'Please tell us your name.'
    const phone = String(data.get('phone') ?? '').replace(/[\s-]/g, '')
    if (!/^\+?\d{10,13}$/.test(phone)) next.phone = 'Enter a phone number with 10 digits, for example 93650 31524.'
    const email = String(data.get('email') ?? '').trim()
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'That email looks incomplete. Write it as name@example.com.'
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus()
      return
    }

    setBusy(true)
    setStatus({ tone: 'idle', text: 'Sending…' })
    try {
      // Netlify Forms: posts to the same origin with the form's name. Works once deployed on Netlify.
      const body = new URLSearchParams(data as unknown as Record<string, string>)
      body.set('form-name', 'enquiry')
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setProduct('')
      setStatus({ tone: 'ok', text: 'Thank you. Your enquiry has reached our team, and we will call you back.' })
    } catch {
      setStatus({ tone: 'error', text: `That did not go through. Please try again, or call us on ${company.phone}.` })
    } finally {
      setBusy(false)
    }
  }

  const field = (name: string) => ({
    name,
    id: `f-${name}`,
    className: 'input',
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `e-${name}` : undefined,
    disabled: busy,
  })
  const err = (name: string) => errors[name] && <p id={`e-${name}`} className="error-text">{errors[name]}</p>

  return (
    <section id="contact" className="section rule-top" aria-labelledby="contact-title">
      <div className="container grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contact-title" style={{ fontSize: 'var(--text-display-s)' }}>Let’s build something extraordinary together.</h2>
          <dl className="mt-12 grid gap-6">
            <div>
              <dt className="label">Call</dt>
              <dd className="mt-1 text-[length:var(--text-xl)]"><a className="link" href={company.phoneHref}>{company.phone}</a></dd>
            </div>
            <div>
              <dt className="label">Write</dt>
              {company.emails.map((m) => <dd key={m} className="mt-1"><a className="link" href={`mailto:${m}`}>{m}</a></dd>)}
            </div>
            <div>
              <dt className="label">Visit</dt>
              <dd className="mt-1 ink-2">{company.unit}, {company.base}</dd>
              <dd className="mt-1 ink-2">Also in {company.offices.slice(0, -1).join(', ')} and {company.offices.at(-1)}</dd>
            </div>
          </dl>
        </div>

        <form className="grid gap-5 bg-[var(--color-paper-2)] p-6 sm:grid-cols-2 sm:p-10 lg:col-span-7" name="enquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={onSubmit} noValidate>
          <input type="hidden" name="form-name" value="enquiry" />
          <p className="hidden"><label>Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>

          <div className="field">
            <label htmlFor="f-name">Name</label>
            <input {...field('name')} autoComplete="name" required />
            {err('name')}
          </div>
          <div className="field">
            <label htmlFor="f-phone">Phone</label>
            <input {...field('phone')} type="tel" autoComplete="tel" inputMode="tel" required />
            {err('phone')}
          </div>
          <div className="field">
            <label htmlFor="f-email">Email (optional)</label>
            <input {...field('email')} type="email" autoComplete="email" />
            {err('email')}
          </div>
          <div className="field">
            <label htmlFor="f-city">City</label>
            <input {...field('city')} autoComplete="address-level2" />
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="f-product">What do you need?</label>
            <select {...field('product')} value={product} onChange={(e) => setProduct(e.target.value)}>
              <option value="">Choose a product</option>
              {enquiryTopics.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="f-message">Project details</label>
            <textarea {...field('message')} rows={5} placeholder="Sizes, quantities, site location, timeline" />
          </div>
          <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
            <button className="btn btn--primary" type="submit" aria-busy={busy || undefined} disabled={busy}>Send enquiry</button>
            <p className="status" role="status" aria-live="polite" data-tone={status.tone}>{status.text}</p>
          </div>
        </form>
      </div>
    </section>
  )
}
