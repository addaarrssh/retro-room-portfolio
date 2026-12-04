import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

/* React 19 routes render errors through these hooks. Without them a component
   that throws inside the R3F canvas disappears silently: the <canvas> element
   is still there, the console is clean, and the scene is simply empty — which
   is indistinguishable from "nothing rendered" and is exactly how a broken
   prop cost hours here. Surfacing them costs nothing. */
const report = (label) => (error, info) => {
  // eslint-disable-next-line no-console
  console.error(`[${label}]`, error?.message ?? error, info?.componentStack ?? '')
  if (typeof window !== 'undefined') {
    window.__reactError = {
      label,
      message: String(error?.message ?? error),
      stack: String(error?.stack ?? ''),
      componentStack: String(info?.componentStack ?? ''),
    }
  }
}

/* Count résumé downloads and clicks out to the live apps in Umami. One
   capture-phase listener covers every link in the room, the desktop and the
   quick view, so no component has to know analytics exists. */
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target?.closest?.('a[href]')
      if (!a || !window.umami) return
      const href = a.getAttribute('href') || ''
      if (/\.pdf($|\?)/i.test(href)) {
        window.umami.track('resume-download', { file: href.split('/').pop() })
      } else if (/^https?:/i.test(href) && !href.includes(window.location.host)) {
        window.umami.track('outbound-click', { url: href })
      }
    },
    true,
  )
}

createRoot(document.getElementById('root'), {
  onUncaughtError: report('REACT UNCAUGHT'),
  onCaughtError: report('REACT CAUGHT'),
  onRecoverableError: report('REACT RECOVERABLE'),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
