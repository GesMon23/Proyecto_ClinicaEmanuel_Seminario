import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Poppins servida desde el propio sitio (sin Google Fonts): solo el alfabeto latino (incluye á, ñ, ü) y los tres
// grosores que se usan. font-bold de Tailwind apunta a 600 (tailwind.config.js), así no se descarga un cuarto archivo.
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'
import { installForceUppercaseInputs } from './utils/forceUppercaseInputs'

installForceUppercaseInputs()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
