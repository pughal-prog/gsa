// Build step only (never sent to visitors): renders each public page to HTML, so search engines and
// WhatsApp or Facebook previews get the full text, title and links without running JavaScript.
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { AuthProvider } from './lib'
import Landing from './pages/Landing'
import Privacy from './pages/Privacy'
import SportPage from './pages/SportPage'
import { ORIGIN, PAGES, SPORT_PAGES, jsonLd, sportPath } from './seo-data'

export { ORIGIN, PAGES, jsonLd }

export function render(path: string) {
  const sport = SPORT_PAGES.find((s) => sportPath(s.slug) === path)
  const page = path === '/' ? <Landing /> : path === '/privacy' ? <Privacy /> : sport ? <SportPage slug={sport.slug} /> : null
  if (!page) throw new Error(`No page for ${path}`)
  return renderToStaticMarkup(<StaticRouter location={path}><AuthProvider>{page}</AuthProvider></StaticRouter>)
}
