import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ORIGIN, PAGES } from './seo-data'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.content = content
}

// Keeps the title, description, canonical address and indexing rule right while moving between pages.
// The first HTML of each public page already has them (see prerender.tsx). Sign-in and the app are not for Google.
export default function Seo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const page = PAGES[path]
    document.title = page?.title ?? 'Global Sports Academy'
    setMeta('name', 'robots', page ? 'index, follow, max-image-preview:large' : 'noindex, nofollow')
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!page) { link?.remove(); return }
    setMeta('name', 'description', page.description)
    setMeta('property', 'og:title', page.title)
    setMeta('property', 'og:description', page.description)
    setMeta('property', 'og:url', ORIGIN + path)
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = ORIGIN + path
  }, [pathname])
  return null
}
