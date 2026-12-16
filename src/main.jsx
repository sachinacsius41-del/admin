
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import App from './App';
import store from './app/store';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#A37547',
              color: '#FFFFFF',
              fontSize: '14px',
              fontFamily: 'Manrope, sans-serif',
            },
            success: {
              iconTheme: {
                primary: '#F4EFE7',
                secondary: '#A37547',
              },
            },
            error: {
              iconTheme: {
                primary: '#FFFFFF',
                secondary: '#BD5148',
              },
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
