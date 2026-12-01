
import { Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home.jsx";
import LeaderDetail from "./pages/LeaderDetail.jsx";
import Regions from "./pages/Regions.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand">
            <span className="flag-bar" />
            <div>
              <h1>Gobernantes de Colombia</h1>
              <small>
                Presidentes, Gobernadores, Alcaldes e Historia Política (Multi-API)
              </small>
            </div>
          </NavLink>

          <nav className="nav-links">
            <NavLink to="/" end>
              Explorador
            </NavLink>
            <NavLink to="/regiones">
              Regiones y Departamentos
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/mandatario/:id"
            element={<LeaderDetail />}
          />
          <Route path="/regiones" element={<Regions />} />
          <Route
            path="*"
            element={
              <p className="status-msg">
                Página no encontrada.
              </p>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
