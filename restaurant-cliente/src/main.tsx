import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ErrorBoundary from './components/ui/ErrorBoundary'
import { BrowserRouter as Router } from 'react-router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Evita que un error de render deje la página en blanco. */}
    <ErrorBoundary>
      <Router>
        <App />
      </Router>
    </ErrorBoundary>
  </StrictMode>,
)
