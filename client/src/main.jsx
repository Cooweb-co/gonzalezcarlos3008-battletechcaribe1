import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ClosetProvider } from './context/ClosetContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClosetProvider>
      <App />
    </ClosetProvider>
  </StrictMode>
);
