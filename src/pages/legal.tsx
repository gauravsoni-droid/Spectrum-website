import { imageRegister, settings } from '../lib/content'
import { PageIntro } from '../components/ui'
import '../styles/pages.css'

// Basic placeholder text. It must be reviewed and replaced by a legal adviser before launch.

function Privacy() {
  return (
    <>
      <h2>Who we are</h2>
      <p>
        This website is run by {settings.owner} for its brand {settings.brand}. You can contact us at <a href={`mailto:${settings.email}`}>{settings.email}</a> or on {settings.phone}.
      </p>
      <h2>What we collect</h2>
      <p>When you send a quotation request, enquiry, visit booking or download request, we receive the details you enter: usually your name, phone number and, if you give them, your email, city, project details and any file you attach.</p>
      <p>With each form we also record the page you sent it from, the page you first arrived on, and any campaign tags in the address, so we know how you found us.</p>
      <h2>How forms are stored</h2>
      <p>Our forms are processed and stored by our website host, Netlify, and copies are sent to our sales team by email. We use your details only to answer your enquiry, prepare quotations and follow up on your project.</p>
      <h2>Analytics</h2>
      <p>If analytics is switched on, we use Google Analytics to understand how visitors use the site, including form submissions, calls and WhatsApp taps. Google may set cookies for this.</p>
      <h2>WhatsApp and phone links</h2>
      <p>Our WhatsApp buttons open WhatsApp with a message naming the page you were on. Messages you send there are handled under WhatsApp’s own terms and privacy policy.</p>
      <h2>Your choices</h2>
      <p>You can ask us to see, correct or delete the details you have sent us by writing to {settings.email}.</p>
    </>
  )
}

function Terms() {
  return (
    <>
      <h2>Using this website</h2>
      <p>
        This website is run by {settings.owner} for its brands {settings.brand} and {settings.matrixName}. By using it you agree to these terms.
      </p>
      <h2>Product information</h2>
      <p>We describe our products as accurately as we can, but sizes, thicknesses, finishes and availability can change. A written quotation from our sales team is what confirms the specification and price of an order.</p>
      <h2>Images</h2>
      <p>Some photographs show glass and aluminium in general use and are not projects by {settings.brand}. Sources are listed on the image credits page.</p>
      <h2>Quotations and orders</h2>
      <p>Prices and delivery times given through this website or on WhatsApp are indications until confirmed in writing. Orders are governed by the terms in our quotation.</p>
      <h2>Content</h2>
      <p>The text, logos and drawings on this site belong to {settings.owner} or are used with permission. Please do not copy them without asking.</p>
      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent to <a href={`mailto:${settings.email}`}>{settings.email}</a>.
      </p>
    </>
  )
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const title = kind === 'privacy' ? 'Privacy policy' : 'Terms'
  return (
    <>
      <PageIntro crumbs={[{ label: title }]} title={title} />
      <section className="section pt-0">
        <div className="container">
          <div className="prose">
            <p className="notice">This is placeholder text for legal review. It will be replaced with the final wording before the site launches.</p>
            {kind === 'privacy' ? <Privacy /> : <Terms />}
            <p className="small muted">Last updated: pending legal review.</p>
          </div>
        </div>
      </section>
    </>
  )
}

export function ImageCredits() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Image credits' }]}
        title="Image credits"
        lead={`Where the pictures on this site come from. Photographs of buildings show glass in general use and are not ${settings.brand} projects unless a project page says so.`}
      />
      <section className="section pt-0">
        <div className="container">
          {imageRegister.length === 0 ? (
            <p className="muted">The image list will appear here.</p>
          ) : (
            <div className="table-scroll">
              <table className="credits">
                <thead>
                  <tr>
                    <th scope="col">Image</th>
                    <th scope="col">Source</th>
                    <th scope="col">Licence</th>
                  </tr>
                </thead>
                <tbody>
                  {imageRegister.map((r) => (
                    <tr key={r.file}>
                      <td>
                        {r.subject}
                        <br />
                        <span className="muted">{r.file}</span>
                      </td>
                      <td data-label="Source">
                        {r.generated ? 'Generated detail image' : r.url ? <a className="link link--inline" href={r.url} target="_blank" rel="noopener">{r.author || r.source}</a> : r.author || r.source}
                        {!r.generated && r.author && r.source && <span className="muted">, {r.source}</span>}
                        {r.note && (
                          <>
                            <br />
                            <span className="muted">{r.note}</span>
                          </>
                        )}
                      </td>
                      <td data-label="Licence">{r.licence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
