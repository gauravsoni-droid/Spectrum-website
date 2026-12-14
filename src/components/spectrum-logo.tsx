/**
 * The Spectrum Safety Glass logo, from the supplied artwork (new-logo.png, cut by a one-off script).
 * 'header': horizontal lockup on a transparent background, for the light header.
 * 'footer': the stacked logo recoloured for the navy footer (white S and wordmark, see-through panes).
 * The link around it carries the accessible name, so the image itself is decorative.
 */
export function SpectrumLogo({ variant = 'header' }: { variant?: 'header' | 'footer' }) {
  if (variant === 'footer') {
    return (
      <picture className="footer-logo">
        <source srcSet="/brand/logo-on-dark.webp" type="image/webp" />
        <img src="/brand/logo-on-dark.png" alt="" width={480} height={368} />
      </picture>
    )
  }
  return (
    <picture>
      <source srcSet="/brand/logo-horizontal.webp" type="image/webp" />
      <img src="/brand/logo-horizontal.png" alt="" width={696} height={168} />
    </picture>
  )
}
