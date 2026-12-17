import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

// Точка входа renderer: монтируем React в контейнер из index.html.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
