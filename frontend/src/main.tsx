import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import { UserDataProvider } from './shared/context/UserDataContext';

import './shared/styles/global.css';
import './shared/styles/components.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <UserDataProvider>
      <App />
    </UserDataProvider>
  </React.StrictMode>,
);