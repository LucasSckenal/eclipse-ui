import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { EclipseProvider } from 'eclipse-ui-react';
import type { Tema } from 'eclipse-ui-react';
import 'eclipse-ui/eclipse-ui.css';
import './painel.css';
import { Painel } from './Painel';

function App() {
  // o tema escolhido fica guardado entre visitas
  const [tema] = useState<Tema>(() => (localStorage.getItem('tema') === 'claro' ? 'claro' : 'escuro'));
  return (
    <EclipseProvider tema={tema} onTema={(t) => localStorage.setItem('tema', t)}>
      <Painel />
    </EclipseProvider>
  );
}

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
