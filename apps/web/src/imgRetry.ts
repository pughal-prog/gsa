// Retries a failed remote photo (CDN hiccup, throttling, slow network) up to 3 times with a short
// back-off, then swaps in a neutral placeholder so a broken-image icon is never shown.
const FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#1e293b'/><stop offset='1' stop-color='#334155'/></linearGradient></defs><rect width='4' height='3' fill='url(#g)'/></svg>",
  )

export function initImageRetry() {
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target as HTMLImageElement
      if (!(img instanceof HTMLImageElement) || img.src.startsWith('data:')) return
      const tries = Number(img.dataset.retry || 0)
      if (tries >= 3) {
        img.src = FALLBACK
        return
      }
      img.dataset.retry = String(tries + 1)
      const base = img.dataset.orig || img.src
      img.dataset.orig = base
      setTimeout(() => {
        img.loading = 'eager'
        img.src = base + (base.includes('?') ? '&' : '?') + 'retry=' + (tries + 1)
      }, 600 * (tries + 1))
    },
    true,
  )
}
