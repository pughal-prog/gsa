import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const ORIGIN = 'https://globalsportsacademy.in'
const PAGES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Global Sports Academy | Fencing and Indoor Sports Training in Namakkal',
    description: 'Global Sports Academy in Namakkal, Tamil Nadu: indoor sports training in fencing, table tennis, carrom, chess, archery and physical fitness. Book a trial class on 9042999507.',
  },
  '/privacy': {
    title: 'Privacy policy and terms | Global Sports Academy',
    description: 'How Global Sports Academy, Namakkal, handles student and parent information in its website and app.',
  },
}

function setMeta(name: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el) }
  el.content = content
}

// Gives every page its own title, description, canonical address and indexing rule.
// Only the home page and the privacy page are for Google; sign-in and the app are not.
export default function Seo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const page = PAGES[path]
    document.title = page?.title ?? 'Global Sports Academy'
    if (page) setMeta('description', page.description)
    setMeta('robots', page ? 'index, follow, max-image-preview:large' : 'noindex, nofollow')
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = ORIGIN + path
  }, [pathname])
  return null
}
