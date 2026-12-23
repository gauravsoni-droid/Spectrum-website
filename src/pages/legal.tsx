import { imageRegister, settings } from '../lib/content'
import { PageIntro } from '../components/ui'
import '../styles/pages.css'

// Generic wording with no company details in it, as the client asked (23 Dec 2026). Not reviewed by a lawyer.

function Privacy() {
  return (
    <>
      <p>This policy explains what information we collect through this website, how we use it and the choices you have. By using this website you agree to this policy.</p>
      <h2>Information we collect</h2>
      <p>We collect the information you choose to give us, for example when you fill in a form or contact us. This may include your name, phone number, email address, location, the details of your enquiry and any files you attach.</p>
      <p>We may also collect basic technical information, such as the pages you visit and how you reached this website.</p>
      <h2>How we use your information</h2>
      <p>We use your information to:</p>
      <ul>
        <li>reply to your enquiries and requests</li>
        <li>prepare quotations and provide our products and services</li>
        <li>arrange appointments and visits</li>
        <li>improve this website and our services</li>
        <li>meet our legal obligations</li>
      </ul>
      <h2>Sharing your information</h2>
      <p>We do not sell your personal information. We may share it with service providers who help us run this website and our business, or where the law requires it.</p>
      <h2>Cookies</h2>
      <p>This website may use cookies and similar technologies to work properly and to help us understand how it is used. You can block or delete cookies in your browser settings.</p>
      <h2>Links to other services</h2>
      <p>This website may link to other websites and services. They have their own privacy policies, and we are not responsible for how they handle your information.</p>
      <h2>Security and storage</h2>
      <p>We take reasonable steps to protect your information, but no method of sending or storing data is completely secure. We keep your information only for as long as we need it for the purposes above or as the law requires.</p>
      <h2>Your choices</h2>
      <p>You can ask us to show you, correct or delete the personal information you have given us. Please use the contact details on this website.</p>
      <h2>Changes to this policy</h2>
      <p>We may update this policy from time to time. The latest version will always be on this page.</p>
    </>
  )
}

function Terms() {
  return (
    <>
      <p>These terms apply to your use of this website. By using it you agree to them. If you do not agree, please do not use this website.</p>
      <h2>Use of this website</h2>
      <p>You may use this website for lawful purposes only. You must not misuse it, try to gain unauthorised access to it, or do anything that could damage it or stop others from using it.</p>
      <h2>Information on this website</h2>
      <p>The information here is for general guidance. We try to keep it accurate and up to date, but we do not guarantee that it is complete or free of errors. Products, specifications and availability may change without notice.</p>
      <h2>Images</h2>
      <p>Images, drawings and animations are for illustration. The actual product may look different.</p>
      <h2>Quotations and orders</h2>
      <p>Nothing on this website is a binding offer. Prices, specifications and delivery times are confirmed only in a written quotation or agreement.</p>
      <h2>Intellectual property</h2>
      <p>The text, images, logos and other content on this website belong to us or are used with permission. You may not copy, change or publish them without written permission.</p>
      <h2>Links to other websites</h2>
      <p>This website may link to other websites. We do not control them and are not responsible for their content.</p>
      <h2>Limitation of liability</h2>
      <p>As far as the law allows, we are not liable for any loss or damage that results from using this website or relying on the information in it.</p>
      <h2>Changes to these terms</h2>
      <p>We may update these terms from time to time. The latest version will always be on this page.</p>
      <h2>Contact</h2>
      <p>If you have questions about these terms, please use the contact details on this website.</p>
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
            {kind === 'privacy' ? <Privacy /> : <Terms />}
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
