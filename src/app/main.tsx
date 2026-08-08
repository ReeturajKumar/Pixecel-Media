import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MediaProvider } from '../react';
import { App } from './App';
import './styles/app.css';

const apiKey = import.meta.env.VITE_PEXELS_API_KEY;

if (!apiKey) {
  console.warn('[app] VITE_PEXELS_API_KEY is not set — copy .env.example to .env.local and add your key.');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MediaProvider config={{ apiKey: apiKey ?? '' }}>
      <App />
    </MediaProvider>
  </StrictMode>
);
