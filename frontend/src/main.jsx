import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import store from './store'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext.jsx'
import API_BASE_URL from './utils/api.js'

// Fire-and-forget warmup ping so Render free-tier wakes up immediately
// while the user is still looking at the login page.
fetch(`${API_BASE_URL}/api/health`).catch(() => {})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            className:
              '!bg-white !text-black !border !border-slate-200 dark:!bg-black dark:!text-white dark:!border-slate-700',
            style: {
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
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
)
