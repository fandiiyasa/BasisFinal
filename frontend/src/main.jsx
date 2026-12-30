import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

// Warm up the connection to the API origin before React mounts and fires requests.
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
try {
  const { origin } = new URL(apiUrl);
  if (origin !== window.location.origin) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    link.crossOrigin = '';
    document.head.appendChild(link);
  }
} catch {
  // ignore malformed API URL
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Offline shell + static asset caching for production builds only.
// Dev keeps plain Vite HMR so edits are never served stale.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Registration is best-effort; the site works normally without it.
    });
  });
}
