import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { families, glassFamilies, settings, whatsappHref } from '../lib/content'
import { leadFields, track } from '../lib/track'
import { Check, WhatsAppIcon } from './ui'

// Every form posts to Netlify Forms, which emails the sales team and keeps each entry
// (exportable as CSV). The static copies Netlify needs to detect the forms are generated
// from FORMS at build time, so field names live in one place.

export const LEAD_FIELDS = ['source-page', 'landing-page', 'campaign', 'referrer']

export const ROLES = ['Architect or interior designer', 'Builder or developer', 'Dealer or fabricator', 'Homeowner', 'Government or institution', 'Other']

export const FORMS: Record<string, string[]> = {
  quote: ['name', 'phone', 'email', 'city', 'role', 'family', 'product', 'area', 'message', 'drawing'],
  trade: ['name', 'phone', 'email', 'company', 'city', 'role', 'message'],
  visit: ['name', 'phone', 'location', 'date', 'message'],
  sample: ['name', 'phone', 'email', 'company', 'product', 'address', 'message'],
  download: ['name', 'phone', 'file'],
}

/** Subject line of the notification email. Netlify uses the posted `subject` field, and `email` as the reply address. */
const SUBJECTS: Record<string, string> = {
  quote: 'New quotation request',
  trade: 'New trade enquiry',
  visit: 'New appointment request',
  sample: 'New sample request',
  download: 'Downloads opened',
}

/** Plain HTML copies of every form for Netlify's build-time form detection. */
export const staticFormsHtml = () =>
  Object.entries(FORMS)
    .map(
      ([name, fields]) =>
        `<form name="${name}" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" hidden>${[...fields, ...LEAD_FIELDS, 'subject', 'bot-field']
          .map((f) => (f === 'drawing' ? `<input type="file" name="${f}">` : `<input name="${f}">`))
          .join('')}</form>`,
    )
    .join('\n')

const PHONE = /^\+?\d{10,13}$/
const MAX_FILE = 7 * 1024 * 1024 // Netlify takes 8 MB for the whole request, text and encoding included

async function post(formName: string, form: HTMLFormElement, extra: Record<string, string> = {}) {
  const data = new FormData(form)
  data.set('form-name', formName)
  data.set('subject', `${SUBJECTS[formName]} from ${data.get('name')}`)
  for (const [k, v] of Object.entries({ ...leadFields(), ...extra })) data.set(k, v)
  const res = await fetch('/', { method: 'POST', body: data })
  if (!res.ok) throw new Error(String(res.status))
  track('form_submit', { form: formName })
}

type Errors = Record<string, string>

/** Today where the visitor is, as a date field writes it (the Swedish format is yyyy-mm-dd). */
const today = () => new Date().toLocaleDateString('sv-SE')

function check(form: HTMLFormElement, names: string[]): Errors {
  const errors: Errors = {}
  for (const n of names) {
    const el = form.elements.namedItem(n) as HTMLInputElement | null
    if (!el) continue
    const v = el.value.trim()
    if (el.required && !v) errors[n] = 'Please fill this in.'
    else if (n === 'phone' && v && !PHONE.test(v.replace(/[\s()-]/g, ''))) errors[n] = 'Enter a phone number with 10 digits, or with the country code.'
    else if (el.type === 'email' && v && !el.checkValidity()) errors[n] = 'Enter an email address like name@example.com.'
    else if (el.type === 'date' && v && v < today()) errors[n] = 'Choose today or a later date.'
    else if (el.type === 'file' && el.files?.[0] && el.files[0].size > MAX_FILE) errors[n] = 'Files can be up to 7 MB.'
  }
  return errors
}

/** Set in the browser: the pages are built once, so a date written then would go stale. */
const fromToday = (el: HTMLInputElement | null) => {
  if (el) el.min = today()
}

function focusFirst(form: HTMLFormElement, errors: Errors) {
  const first = Object.keys(errors)[0]
  if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
}

type FieldProps = {
  name: string
  label: string
  errors: Errors
  required?: boolean
  hint?: string
  className?: string
  children: (props: { id: string; name: string; required?: boolean; 'aria-invalid'?: boolean; 'aria-describedby'?: string; className: string }) => ReactNode
}

export function Field({ name, label, errors, required, hint, className, children }: FieldProps) {
  const id = useId()
  const err = errors[name]
  const described = [hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${className ?? ''}`}>
      <label htmlFor={id}>
        {label} {!required && <span className="hint">(optional)</span>}
      </label>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {children({ id, name, required, 'aria-invalid': err ? true : undefined, 'aria-describedby': described, className: 'input' })}
      {err && (
        <p className="error-text" id={`${id}-err`}>
          {err}
        </p>
      )}
    </div>
  )
}

const Honeypot = () => (
  <p hidden>
    <label>
      Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
    </label>
  </p>
)

function Thanks({ title, text, pageName }: { title: string; text: string; pageName: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div ref={ref} tabIndex={-1} className="grid gap-4 outline-none" role="status">
      <span className="text-[var(--color-ok)]">
        <Check draw />
      </span>
      <h3 className="text-2xl">{title}</h3>
      <p className="muted">{text}</p>
      <p>
        <a className="btn btn--quiet" href={whatsappHref(pageName)} target="_blank" rel="noopener">
          <WhatsAppIcon /> Continue on WhatsApp
        </a>
      </p>
    </div>
  )
}

const replyText = () =>
  settings.replyTime ? `Our sales team will reply ${settings.replyTime}.` : 'Our sales team will call you back on the number you gave.'

/**
 * The quotation form. On a phone it is two short steps: name, phone and product first, then the details.
 * On wider screens both steps show at once.
 */
export function QuoteForm({ product, family, pageName = 'Quotation request' }: { product?: string; family?: string; pageName?: string }) {
  const [step, setStep] = useState(1)
  const [narrow, setNarrow] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const mq = matchMedia('(max-width: 47.99rem)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const first = ['name', 'phone', 'family']
  const rest = ['email', 'city', 'role', 'area', 'message', 'drawing']

  const next = () => {
    const form = formRef.current!
    const e = check(form, first)
    setErrors(e)
    if (Object.keys(e).length) return focusFirst(form, e)
    setStep(2)
    requestAnimationFrame(() => (form.elements.namedItem('email') as HTMLElement | null)?.focus({ preventScroll: true }))
  }

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const form = ev.currentTarget
    const e = check(form, [...first, ...rest])
    setErrors(e)
    if (Object.keys(e).length) {
      if (narrow && first.some((n) => e[n])) setStep(1)
      return requestAnimationFrame(() => focusFirst(form, e))
    }
    setState('sending')
    try {
      await post('quote', form)
      setState('sent')
    } catch {
      setState('failed')
    }
  }

  if (state === 'sent') return <Thanks title="Thank you, we have your request." text={replyText()} pageName={pageName} />

  return (
    <form ref={formRef} className="form" onSubmit={submit} noValidate>
      <Honeypot />
      {product && <input type="hidden" name="product" value={product} />}
      {narrow && (
        <p className="small muted" aria-live="polite">
          Step {step} of 2
        </p>
      )}
      <div className="steps-viewport">
        <div className="steps-track" style={narrow ? { transform: `translateX(-${(step - 1) * 100}%)` } : { flexDirection: 'column', gap: 20 }}>
          <fieldset inert={narrow && step !== 1} className="form-grid form-grid--2">
            <legend className="visually-hidden">Your details</legend>
            <Field name="name" label="Name" errors={errors} required>
              {(p) => <input {...p} autoComplete="name" />}
            </Field>
            <Field name="phone" label="Phone" errors={errors} required>
              {(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" />}
            </Field>
            {/* a named product (product pages, "Ask about…" links) is enough; the family is then optional */}
            <Field name="family" label="Product" errors={errors} required={!product} className="span-2">
              {(p) => (
                <select {...p} defaultValue={families.find((f) => f.slug === family)?.name ?? ''}>
                  <option value="" disabled={!product}>
                    Choose a product family
                  </option>
                  {families.map((f) => (
                    <option key={f.slug}>{f.name}</option>
                  ))}
                  <option>Not sure yet</option>
                </select>
              )}
            </Field>
          </fieldset>
          <fieldset inert={narrow && step !== 2} className="form-grid form-grid--2">
            <legend className="visually-hidden">Project details</legend>
            <Field name="email" label="Email" errors={errors}>
              {(p) => <input {...p} type="email" autoComplete="email" />}
            </Field>
            <Field name="city" label="City" errors={errors}>
              {(p) => <input {...p} autoComplete="address-level2" />}
            </Field>
            <Field name="role" label="Who you are" errors={errors}>
              {(p) => (
                <select {...p} defaultValue="">
                  <option value="">Choose one</option>
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field name="area" label="Approximate area or sizes" errors={errors}>
              {(p) => <input {...p} placeholder="For example 40 sq m, or 12 panels of 1200 × 2400 mm" />}
            </Field>
            <Field name="message" label="Message" errors={errors} className="span-2">
              {(p) => <textarea {...p} />}
            </Field>
            <Field name="drawing" label="Drawing or photo" errors={errors} hint="PDF, image or CAD file, up to 7 MB." className="span-2">
              {(p) => <input {...p} type="file" accept="image/*,.pdf,.dwg,.dxf" />}
            </Field>
          </fieldset>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {narrow && step === 1 ? (
          <button type="button" className="btn btn--primary" onClick={next}>
            Next
          </button>
        ) : (
          <>
            {narrow && (
              <button type="button" className="btn btn--quiet" onClick={() => setStep(1)}>
                Back
              </button>
            )}
            <button className="btn btn--primary" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending' : 'Send request'}
            </button>
          </>
        )}
      </div>
      {state === 'failed' && (
        <p className="error-text" role="alert">
          The request did not go through. Please try again, or message us on WhatsApp.
        </p>
      )}
    </form>
  )
}

export type FieldDef = {
  name: string
  label: string
  type?: 'text' | 'tel' | 'email' | 'date' | 'textarea' | 'select'
  options?: string[]
  required?: boolean
  hint?: string
  autoComplete?: string
  span?: boolean
}

/** A short enquiry form for the trade, site visits, samples and gated downloads. */
export function EnquiryForm({
  name,
  fields,
  submitLabel,
  thanks,
  pageName,
  extra,
  onDone,
}: {
  name: keyof typeof FORMS
  fields: FieldDef[]
  submitLabel: string
  thanks: { title: string; text?: string }
  pageName: string
  extra?: Record<string, string>
  onDone?: () => void
}) {
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const form = ev.currentTarget
    const e = check(
      form,
      fields.map((f) => f.name),
    )
    setErrors(e)
    if (Object.keys(e).length) return focusFirst(form, e)
    setState('sending')
    try {
      await post(name, form, extra)
      setState('sent')
      onDone?.()
    } catch {
      setState('failed')
    }
  }

  if (state === 'sent') return <Thanks title={thanks.title} text={thanks.text ?? replyText()} pageName={pageName} />

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Honeypot />
      <div className="form-grid form-grid--2">
        {fields.map((f) => (
          <Field key={f.name} name={f.name} label={f.label} errors={errors} required={f.required} hint={f.hint} className={f.span || f.type === 'textarea' ? 'span-2' : ''}>
            {(p) =>
              f.type === 'textarea' ? (
                <textarea {...p} />
              ) : f.type === 'select' ? (
                <select {...p} defaultValue="">
                  <option value="" disabled={f.required}>
                    Choose one
                  </option>
                  {f.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input {...p} ref={f.type === 'date' ? fromToday : undefined} type={f.type ?? 'text'} autoComplete={f.autoComplete} inputMode={f.type === 'tel' ? 'tel' : undefined} />
              )
            }
          </Field>
        ))}
      </div>
      <div>
        <button className="btn btn--primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending' : submitLabel}
        </button>
      </div>
      {state === 'failed' && (
        <p className="error-text" role="alert">
          That did not go through. Please try again, or message us on WhatsApp.
        </p>
      )}
    </form>
  )
}

/** Common field sets, so pages do not repeat them. */
export const nameAndPhone: FieldDef[] = [
  { name: 'name', label: 'Name', required: true, autoComplete: 'name' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel' },
]

export const glassFamilyNames = () => glassFamilies.map((f) => f.name)

/** The appointment form (the client prototype's #visit): name, phone and a place to meet are required, the date is not.
 *  The place goes in the 'location' field, which the visit form has always used, so Netlify's columns stay the same. */
export const appointmentFields = (): FieldDef[] => [
  ...nameAndPhone,
  { name: 'location', label: 'Where to meet', type: 'select', required: true, options: settings.meetingPlaces },
  { name: 'date', label: 'Preferred date', type: 'date' },
  { name: 'message', label: 'What you need', type: 'textarea' },
]
