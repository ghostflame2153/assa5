import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Nav from './nav.jsx';

const navContainer = document.getElementById('nav-root');

if (navContainer) {
  createRoot(navContainer).render(
    <StrictMode>
      <Nav />
    </StrictMode>
  );
}