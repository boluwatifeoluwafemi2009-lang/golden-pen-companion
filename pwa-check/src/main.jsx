import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/tokens.css'
import './styles/landing.css'
import './styles/theme.css'

createRoot(document.getElementById('root')).render(<App />)

// Register the PWA service worker in production only.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Golden Pen service worker registration failed:', error)
    })
  })
}
