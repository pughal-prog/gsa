import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { AuthProvider } from './lib'

import { initRipple } from './components/fx'
initRipple()
import { initImageRetry } from './imgRetry'
initImageRetry()

// After a new version goes live, an open tab may ask for an old file that is gone: reload once to get the new one.
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('gsa-reload') || 0) < 30000) return
    sessionStorage.setItem('gsa-reload', String(Date.now()))
  } catch { return }
  e.preventDefault()
  location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
