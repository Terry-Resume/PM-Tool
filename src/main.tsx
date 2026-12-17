import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StudioShell } from '../studio/react';
import './styles.css';
import './app.css';
import './suite.css';

createRoot(document.getElementById('root')!).render(<StrictMode><StudioShell app="pm"><App /></StudioShell></StrictMode>);
