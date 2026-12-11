import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { StoreProvider } from './context/StoreContext.jsx'
import { AdminProvider } from './context/AdminContext.jsx'
import './styles/App.css'
import './styles/site.css'
import './styles/portal.css'
import './styles/motion.css'
import './styles/services.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StoreProvider>
      <AdminProvider>
        <App />
      </AdminProvider>
    </StoreProvider>
  </BrowserRouter>
)
