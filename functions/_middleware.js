// Cloudflare Pages Function for the "gsa-web" project (runs before the static site).
// gsa-web.pages.dev is not used: send every visitor to the same page on globalsportsacademy.in.
// Preview links such as 1a2b3c4d.gsa-web.pages.dev keep working for checking new builds.
export const onRequest = async ({ request, next, env }) => {
  const url = new URL(request.url)
  if (url.hostname === 'gsa-web.pages.dev') {
    url.protocol = 'https:'
    url.hostname = 'globalsportsacademy.in'
    url.port = ''
    return Response.redirect(url.toString(), 301)
  }
  // One address only: www.globalsportsacademy.in goes to globalsportsacademy.in so Google
  // indexes a single host and shows one site name ("Global Sports Academy").
  if (url.hostname === 'www.globalsportsacademy.in') {
    url.protocol = 'https:'
    url.hostname = 'globalsportsacademy.in'
    url.port = ''
    return Response.redirect(url.toString(), 301)
  }
  // Pages inside the app (/app/students and so on) are not files: serve the empty app page for them.
  // Every other unknown address gets the real 404 page.
  if (url.pathname.startsWith('/app/') && (request.method === 'GET' || request.method === 'HEAD')) {
    const page = await env.ASSETS.fetch(new URL('/app', url))
    const res = new Response(page.body, page)
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }
  return next()
}
