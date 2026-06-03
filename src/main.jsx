import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CompareProvider } from './context/CompareContext';
import { ThemeProvider } from './context/ThemeContext';
import App from "./App";
import "./index.css";

// One-time cleanup: remove old static-data favorites/cart that used numeric IDs
// This runs once and sets a flag so it doesn't run again
if (!localStorage.getItem('_cleaned_v2')) {
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('favorites_') || key.startsWith('cart_')) {
      try {
        const data = JSON.parse(localStorage.getItem(key) || '[]');
        // Keep only items with MongoDB ObjectId-length keys (24 chars)
        const clean = data.filter(c => {
          const id = String(c._id || c.id || '');
          return id.length >= 20;
        });
        localStorage.setItem(key, JSON.stringify(clean));
      } catch { localStorage.removeItem(key); }
    }
  });
  localStorage.setItem('_cleaned_v2', '1');
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <CompareProvider>
            <ThemeProvider>
              <App />
              <Toaster position="top-right" />
            </ThemeProvider>
          </CompareProvider>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);