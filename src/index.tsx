import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { AuthProvider } from './context/AuthContext'; // <-- Import
import { ModalProvider } from './context/ModalContext'; 


const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <AuthProvider>  {/* <-- Wrap App */}
      <ModalProvider> {/* <-- Wrap the app */}
        <App />
      </ModalProvider>
    </AuthProvider>
  </React.StrictMode>
);

reportWebVitals();
