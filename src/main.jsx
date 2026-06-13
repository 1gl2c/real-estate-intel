import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import useAppStore from './store/useAppStore.js'

// Dev helper — expose store globally for testing
if (import.meta.env.DEV) {
  window.__store = useAppStore
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
