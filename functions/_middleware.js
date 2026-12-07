// Cloudflare Pages Function for the "gsa-web" project (runs before the static site).
// gsa-web.pages.dev is not used: send every visitor to the same page on globalsportsacademy.in.
// Preview links such as 1a2b3c4d.gsa-web.pages.dev keep working for checking new builds.
export const onRequest = async ({ request, next }) => {
  const url = new URL(request.url)
  if (url.hostname === 'gsa-web.pages.dev') {
    url.protocol = 'https:'
    url.hostname = 'globalsportsacademy.in'
    url.port = ''
    return Response.redirect(url.toString(), 301)
  }
  return next()
}
