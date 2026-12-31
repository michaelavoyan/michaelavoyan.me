import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {App} from './App';
import './styles/tokens.css';
import './styles/base.css';

const container = document.getElementById('root');
if (container === null) {
  throw new Error('Root element #root not found');
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Prerendered builds ship markup inside #root (hydrate); the dev server serves it empty.
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
