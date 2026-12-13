import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './uiPolish.js'
import App from './App.jsx'

// Hot Takes Night lives at /?ht=host (projector) and /?ht=play (phones)
const HotTakes = lazy(() => import('./HotTakes.jsx'))
const isHotTakes = new URLSearchParams(window.location.search).has('ht')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isHotTakes ? <Suspense fallback={null}><HotTakes /></Suspense> : <App />}
  </StrictMode>,
)

// Register the service worker on every launch so push can wake the app
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
}
