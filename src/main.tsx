import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Safe, AppCrash } from './components/Safe';
import './styles/app.css';
import './lib/meanings';
import App from './App';

// Si después de publicar una versión nueva falta un archivo viejo, recarga una vez.
window.addEventListener('vite:preloadError', () => { if (!sessionStorage.getItem('taro-reloaded')) { sessionStorage.setItem('taro-reloaded', '1'); window.location.reload(); } });

createRoot(document.getElementById('root')!).render(<StrictMode><Safe name="app" fallback={<AppCrash />}><App /></Safe></StrictMode>);
