import { company, nav } from '../content'

export default function Footer({ base = '' }: { base?: string }) {
  return (
    <footer className="footer rule-top">
      <div className="container grid grid-cols-1 gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="wordmark"><b>SPECTRUM</b><span>Industries</span></p>
          <p className="mt-4 max-w-[36ch] ink-2">{company.promise}.</p>
          <p className="mt-6 text-[length:var(--text-lg)]">{company.sign}</p>
          <p className="mt-6 label">{company.unit}, {company.unitNote}. {company.base}.</p>
        </div>

        <nav aria-label="Quick links" className="md:col-span-2">
          <h2 className="mini-head">Quick links</h2>
          <ul className="grid gap-2">
            {nav.map((l) => <li key={l.href}><a href={base + l.href}>{l.label}</a></li>)}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="mini-head">Contact</h2>
          <ul className="grid gap-2">
            <li><a href={company.phoneHref}>{company.phone}</a></li>
            {company.emails.map((e) => <li key={e}><a href={`mailto:${e}`}>{e}</a></li>)}
            {company.sites.map((s) => <li key={s}><a href={`https://${s}`} rel="noopener">{s}</a></li>)}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="mini-head">Offices</h2>
          <ul className="grid gap-2 ink-2">
            <li>{company.base}</li>
            {company.offices.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </div>
      </div>

      <div className="container flex flex-col gap-3 border-t border-[var(--color-rule)] py-8 md:flex-row md:items-center md:justify-between">
        <p className="label">© {new Date().getFullYear()} {company.name}.</p>
        <p className="label">Product, machinery and scene images are illustrative.</p>
        <a className="label" href="/terms-and-conditions">Terms &amp; Conditions</a>
      </div>
    </footer>
  )
}
