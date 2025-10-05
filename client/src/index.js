import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { IdeaProvider } from './context/IdeaContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <IdeaProvider>
        <App />
      </IdeaProvider>
    </AuthProvider>
  </React.StrictMode>
);
