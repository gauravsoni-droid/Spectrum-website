/**
 * The Spectrum Safety Glass logo, from the supplied artwork (new-logo.png, cut by a one-off script).
 * 'header': horizontal lockup on a transparent background, for the light header.
 * 'footer': the full stacked logo on its own white tile, since its navy mark would vanish on the dark footer.
 * The link around it carries the accessible name, so the image itself is decorative.
 */
export function SpectrumLogo({ variant = 'header' }: { variant?: 'header' | 'footer' }) {
  if (variant === 'footer') {
    return (
      <span className="footer-logo">
        <picture>
          <source srcSet="/brand/spectrum-logo.webp" type="image/webp" />
          <img src="/brand/spectrum-logo.png" alt="" width={640} height={498} />
        </picture>
      </span>
    )
  }
  return (
    <picture>
      <source srcSet="/brand/logo-horizontal.webp" type="image/webp" />
      <img src="/brand/logo-horizontal.png" alt="" width={683} height={168} />
    </picture>
  )
}
