import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// The build pre-renders the page for crawlers; rendering afresh replaces that markup, so the theme and motion
// preferences read in the browser never conflict with it.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
