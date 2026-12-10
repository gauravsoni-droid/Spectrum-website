import { settings } from './content'

// Lead tracking: every enquiry records the page it was sent from and the campaign that
// brought the visitor in. Analytics events go to Google Analytics only when an ID is set.

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

const KEY = 'spectrum-lead-source'

/** Called once on load: keeps the first landing page and any utm_ campaign tags for this visit. */
export function rememberSource() {
  if (sessionStorage.getItem(KEY)) return
  const q = new URLSearchParams(location.search)
  const campaign = ['utm_source', 'utm_medium', 'utm_campaign'].map((k) => q.get(k)).filter(Boolean).join(' / ')
  sessionStorage.setItem(KEY, JSON.stringify({ landing: location.pathname, campaign, referrer: document.referrer }))
}

/** Hidden fields added to every form submission. */
export function leadFields(): Record<string, string> {
  const s = JSON.parse(sessionStorage.getItem(KEY) || '{}')
  return {
    'source-page': `${document.title} (${location.pathname})`,
    'landing-page': s.landing ?? '',
    campaign: s.campaign ?? '',
    referrer: s.referrer ?? '',
  }
}

export function track(event: 'form_submit' | 'whatsapp_tap' | 'call_tap' | 'download', detail: Record<string, string> = {}) {
  window.dataLayer?.push({ event, page: location.pathname, ...detail })
}

/** Loads Google Analytics once, if an ID is set in the content system. */
export function loadAnalytics() {
  if (!settings.gaId || window.dataLayer) return
  window.dataLayer = []
  const gtag = (...args: unknown[]) => window.dataLayer!.push(args)
  gtag('js', new Date())
  gtag('config', settings.gaId)
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${settings.gaId}`
  document.head.append(s)
}

/** Records call and WhatsApp taps anywhere on the page. */
export function trackContactTaps() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a')
    if (!a) return
    if (a.href.startsWith('tel:')) track('call_tap')
    else if (a.href.includes('wa.me/')) track('whatsapp_tap')
  })
}
