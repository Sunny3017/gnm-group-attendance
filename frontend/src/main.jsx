import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import store from './store'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'
import API_BASE_URL from './utils/api.js'

// Fire-and-forget warmup ping so Render free-tier wakes up immediately
// while the user is still looking at the login page.
fetch(`${API_BASE_URL}/api/health`).catch(() => {})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 12px 28px -8px rgba(16,24,40,0.14), 0 4px 10px -4px rgba(16,24,40,0.06)',
            fontSize: '14px',
            fontWeight: 500,
            padding: '12px 14px',
          },
          success: { iconTheme: { primary: '#059669', secondary: '#ffffff' } },
          error: { iconTheme: { primary: '#dc2626', secondary: '#ffffff' } },
        }}
      />
    </Provider>
  </React.StrictMode>,
)
