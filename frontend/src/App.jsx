import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import President from './pages/President.jsx';
import Regions from './pages/Regions.jsx';

export default function App() {
  return (
    <>
      <header className="top">
        <NavLink to="/" className="brand">Presidentes de Colombia</NavLink>
        <nav>
          <NavLink to="/" end>Presidentes</NavLink>
          <NavLink to="/regiones">Regiones</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/presidente/:id" element={<President />} />
          <Route path="/regiones" element={<Regions />} />
          <Route path="*" element={<p className="state">Página no encontrada.</p>} />
        </Routes>
      </main>
      <footer className="foot">
        Datos de <a href="https://api-colombia.com" target="_blank" rel="noreferrer">API Colombia</a>.
      </footer>
    </>
  );
}
