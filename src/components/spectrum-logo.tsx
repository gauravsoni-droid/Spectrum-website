/**
 * The Spectrum Safety Glass logo, from the supplied artwork (new-logo.png, cut by a one-off script).
 * Horizontal lockup on a transparent background, for the top bar.
 * The link around it carries the accessible name, so the image itself is decorative.
 */
export function SpectrumLogo() {
  return (
    <picture>
      <source srcSet="/brand/logo-horizontal.webp" type="image/webp" />
      <img src="/brand/logo-horizontal.png" alt="" width={696} height={168} />
    </picture>
  )
}
