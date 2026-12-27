// Runs after "vite build". Writes one HTML file per public page, an empty shell for sign-in and the app,
// a real 404 page and the sitemap into dist.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const web = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(web, 'dist')
const { render, PAGES, ORIGIN, jsonLd } = await import(pathToFileURL(join(web, '.ssr', 'prerender.js')).href)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const swap = (html, re, to) => {
  if (!re.test(html)) throw new Error(`index.html no longer has ${re}`)
  return html.replace(re, () => to)
}
const write = (file, text) => { mkdirSync(dirname(join(dist, file)), { recursive: true }); writeFileSync(join(dist, file), text) }

const paths = Object.keys(PAGES)
for (const path of paths) {
  const { title, description } = PAGES[path]
  const url = ORIGIN + path
  let h = template
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
  h = swap(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`)
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`)
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`)
  h = swap(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`)
  h = swap(h, /<!--jsonld-->/, `<script type="application/ld+json">${JSON.stringify(jsonLd(path)).replace(/</g, '\\u003c')}</script>`)
  // first visit to the home page: keep the screen white until the intro animation takes over
  if (path === '/') h = swap(h, /<!--cover-->/, `<script>try{if(!sessionStorage.getItem('gsa-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('gsa-cover');setTimeout(function(){d.classList.remove('gsa-cover')},4000)}}catch(e){}</script>`)
  h = swap(h, /<div id="root"><\/div>/, `<div id="root">${render(path)}</div>`)
  write(path === '/' ? 'index.html' : `${path.slice(1)}.html`, h)
}

// sign-in, sign-up, the app and unknown addresses start from an empty page that Google must not index
let shell = template
shell = swap(shell, /<title>[^<]*<\/title>/, '<title>Global Sports Academy</title>')
shell = swap(shell, /<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow" />')
shell = swap(shell, /\s*<link rel="canonical"[^>]*>/, '')
for (const f of ['login.html', 'signup.html', 'app.html', '404.html']) write(f, shell)

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${ORIGIN + p}</loc></url>`).join('\n')}
</urlset>
`)
console.log(`Prerendered ${paths.length} pages: ${paths.join(', ')}`)
