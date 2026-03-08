/* COMPONENT ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/main.jsx
MADE BY JAKUB OLSZEWSKI
*/

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);