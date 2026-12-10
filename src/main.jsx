import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './uiPolish.js'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register the service worker on every launch so push can wake the app
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
}
