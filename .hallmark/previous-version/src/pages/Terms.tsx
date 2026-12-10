import { useEffect } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { company } from '../content'

// PLACEHOLDER: every clause below must be reviewed and replaced by a qualified legal advisor before launch.
const sections: { title: string; body: string[] }[] = [
  { title: 'About these terms', body: [`These terms govern your use of the ${company.name} website. By using the site you agree to them.`] },
  { title: 'Information on this website', body: ['Product descriptions, specifications and images are provided for general guidance. Images may be illustrative. Final specifications are confirmed in a written quotation.'] },
  { title: 'Quotations and orders', body: ['Enquiries sent through this website are not orders. Prices, quantities, delivery and installation terms are agreed separately in writing.'] },
  { title: 'Intellectual property', body: ['Text, graphics and branding on this website belong to their respective owners and may not be reused without permission.'] },
  { title: 'Privacy', body: ['Details you send through the enquiry form are used to respond to your enquiry. A full privacy policy will be published here.'] },
  { title: 'Limitation of liability', body: ['To be drafted by legal counsel.'] },
  { title: 'Governing law', body: ['To be confirmed by legal counsel.'] },
  { title: 'Contact', body: [`Questions about these terms can be sent to ${company.emails[0]} or by calling ${company.phone}.`] },
]

export default function Terms() {
  useEffect(() => { document.title = `Terms & Conditions | ${company.name}` }, [])
  return (
    <>
      <Nav base="/" />
      <main id="main" className="container pb-[var(--section-gap)] pt-[calc(var(--nav-h)+var(--space-3xl))]">
        <h1 style={{ fontSize: 'var(--text-display-s)' }}>Terms &amp; Conditions</h1>
        <div className="notice prose mt-10" role="note">
          <p><strong>Placeholder for legal review.</strong> This page holds sample wording only. It is not legal advice and must be reviewed, completed and approved by a qualified legal advisor before the website goes live.</p>
        </div>
        <div className="prose">
          {sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.body.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          ))}
          <p className="mt-16 label">Last updated: pending legal review.</p>
        </div>
      </main>
      <Footer base="/" />
    </>
  )
}
