import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
root.replaceChildren() // drop the pre-rendered copy, the live app takes over
root.removeAttribute('data-prerendered')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
