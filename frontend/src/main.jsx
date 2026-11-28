import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/app.css';
import './data/scenario-data.js';
import './services/data-adapter.js';
import './services/source-api.js';
import './features/navigation/section-access.js';
import './features/alerts/evidence-engine.js';
import './features/alerts/alert-engine.js';
import './features/tests/scenario-tests.js';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
