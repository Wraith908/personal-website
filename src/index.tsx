import React from 'react';
import ReactDOM from 'react-dom/client';
import Main from './components/Main';
import Footer from './Footer';
import './styles/theme.css';
import './styles/fonts.css';
import './mainstyle.css';
import './styles/cards.css';
import './styles/footer.css';
import { initialisePWA } from './pwaUpdates';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
    <React.StrictMode>
        <Main />
        <Footer />
    </React.StrictMode>
);

initialisePWA();
