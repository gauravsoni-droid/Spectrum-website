import type { MouseEvent } from 'react'
import { marked } from 'marked'
import { Link, useNavigate } from '../lib/router'
import { faq, posts, type Post } from '../lib/content'
import { FaqList, Img, PageIntro } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import '../styles/pages.css'

const dateText = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function KnowledgeIndex() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Knowledge centre' }]} title="Knowledge centre" lead="Plain-English guides to choosing, specifying and ordering architectural glass." />
      <section className="section pt-0">
        <div className="container">
          {posts.length === 0 ? (
            <p className="muted">New guides are on their way.</p>
          ) : (
            <ul className="post-list" data-stagger>
              {posts.map((p) => (
                <li key={p.slug} className="card" data-reveal>
                  {p.image && (
                    <div className="card__media">
                      <Img src={p.image} alt={p.alt ?? ''} sizes="(min-width: 64rem) 400px, 100vw" />
                    </div>
                  )}
                  <p className="post-meta">{dateText(p.date)}</p>
                  <Link to={`/knowledge/${p.slug}`} className="card__title">
                    {p.title}
                  </Link>
                  <p>{p.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

export function PostPage({ post }: { post: Post }) {
  const go = useNavigate()
  // Links written in the post body stay inside the site without a full page load.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as Element).closest('a')
    const href = a?.getAttribute('href')
    if (!href?.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    go(href)
  }
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 2)
  return (
    <>
      <PageIntro crumbs={[{ label: 'Knowledge centre', to: '/knowledge' }, { label: post.title }]} title={post.title} lead={post.summary}>
        <p className="post-meta">{dateText(post.date)}</p>
      </PageIntro>
      <article className="section pt-0">
        <div className="container grid gap-12">
          {post.image && (
            <div className="post-media">
              <Img src={post.image} alt={post.alt ?? ''} sizes="(min-width: 64rem) 900px, 100vw" />
            </div>
          )}
          <div className="prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: marked.parse(post.body, { async: false }) }} />
        </div>
      </article>
      {others.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <h2 className="mb-10">More guides</h2>
            <ul className="post-list">
              {others.map((p) => (
                <li key={p.slug} className="card">
                  <Link to={`/knowledge/${p.slug}`} className="card__title">
                    {p.title}
                  </Link>
                  <p>{p.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}

export function FaqPage() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Questions and answers' }]} title="Questions and answers" lead="Common questions about our glass, quotations and delivery. If yours is not here, ask us." />
      <section className="section pt-0">
        <div className="container grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <FaqList items={faq} />
          <aside className="grid gap-3 content-start">
            <h2 className="text-xl">Read more</h2>
            <ul className="grid gap-2 list-none p-0 m-0">
              <li>
                <Link to="/find-your-glass" className="link">
                  Find your glass
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="link">
                  Knowledge centre
                </Link>
              </li>
              <li>
                <Link to="/glass" className="link">
                  All glass products
                </Link>
              </li>
            </ul>
          </aside>
        </div>
      </section>
      <QuoteSection pageName="Questions and answers" title="Still have a question?" text="Send it with your enquiry, or call or message us on WhatsApp." />
    </>
  )
}
