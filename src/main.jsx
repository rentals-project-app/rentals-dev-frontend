import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { LanguageProvider } from './i18n/LanguageContext'
import { ThemeProvider } from './context/ThemeContext'
import { UserProvider } from './context/UserContext'
import { ToastProvider } from './context/ToastContext'
import { NotificationProvider } from './context/NotificationContext'
import { FavoritesProvider } from './context/FavoritesContext'
import './index.css'
import App from './App.jsx'
import Toast from './components/ui/Toast/Toast'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID_HERE.apps.googleusercontent.com";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <LanguageProvider>
          <ThemeProvider>
            <UserProvider>
              <ToastProvider>
                <NotificationProvider>
                  <FavoritesProvider>
                    <App />
                    <Toast />
                  </FavoritesProvider>
                </NotificationProvider>
              </ToastProvider>
            </UserProvider>
          </ThemeProvider>
        </LanguageProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>,
)
