import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppProvider } from '@/store/AppProvider'
import { ThemeProvider } from '@/store/ThemeProvider'
import { ToastProvider } from '@/store/ToastProvider'
import { App } from './App'
import '@/styles/global.css'
import 'leaflet/dist/leaflet.css'

const container = document.getElementById('root')

if (!container) {
  throw new Error('No se encontró el elemento #root')
}

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <AppProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AppProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
