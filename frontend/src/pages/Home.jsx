import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchLeaders } from "../api";

const ROLE_TABS = [
  { id: "all", label: "Todos" },
  { id: "president", label: "Presidentes" },
  { id: "governor", label: "Gobernadores" },
  { id: "mayor", label: "Alcaldes" },
  { id: "colonial", label: "Época española" },
  { id: "historical", label: "Independencia y Gran Colombia" },
  { id: "other", label: "Otros / Históricos" },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get("role") || "all");
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [territory, setTerritory] = useState(searchParams.get("territory") || "");
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchLeaders({ role, q, territory });
        if (active) setLeaders(data.items || []);
      } catch (err) {
        if (active) setError(err.message || "Error consultando APIs");
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    const nextParams = {};
    if (role !== "all") nextParams.role = role;
    if (q.trim()) nextParams.q = q.trim();
    if (territory.trim()) nextParams.territory = territory.trim();
    setSearchParams(nextParams, { replace: true });

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [role, q, territory, setSearchParams]);

  return (
    <section>
      <div className="hero-panel">
        <h2>Archivo histórico de autoridades y gobernantes del territorio colombiano</h2>
        <p>
          Recorre desde las autoridades coloniales españolas y las juntas de independencia hasta la Gran Colombia y la república actual. Consulta datos desde <strong>API Colombia</strong>,{" "}
          <strong>Wikidata</strong>, <strong>Wikipedia</strong> y{" "}
          <strong>Datos Abiertos</strong>. Busca por nombre, territorio o cargo. Los registros coloniales y de la independencia se identifican por su periodo y tipo de autoridad.
        </p>

        <div className="filters-grid">
          <input
            type="search"
            className="input"
            placeholder="Buscar por nombre o cargo (Bolívar, Santander, virrey)..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <input
            type="text"
            className="input"
            placeholder="Filtrar por territorio (ej. Antioquia, Bogotá, Boyacá)..."
            value={territory}
            onChange={(e) => setTerritory(e.target.value)}
          />
        </div>

        <div className="tabs">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${role === tab.id ? "active" : ""}`}
              onClick={() => setRole(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="status-msg">Consultando APIs externas...</p>}
      {error && <p className="status-msg error">{error}</p>}

      {!loading && !error && (
        <>
          <p className="results-count">
            Mostrando <strong>{leaders.length}</strong> resultados
          </p>

          <div className="cards-grid">
            {leaders.map((leader) => (
              <article key={leader.id} className="leader-card">
                <div className="card-header">
                  <span className={`badge badge-${leader.roleType}`}>
                    {leader.roleLabel}
                  </span>
                  <span className="source-tag">{leader.source}</span>
                </div>

                {leader.image && (
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="leader-avatar"
                    loading="lazy"
                  />
                )}

                <h3>{leader.name}</h3>

                {leader.aliases?.length > 0 && (
                  <p className="aliases">
                    <strong>Conocido como:</strong> {leader.aliases.join(", ")}
                  </p>
                )}

                <p className="meta">
                  <strong>Territorio:</strong> {leader.territory}
                </p>
                {leader.era && <p className="meta"><strong>Etapa:</strong> {leader.era}</p>}
                {(leader.periodStart || leader.periodEnd) && (
                  <p className="meta">
                    <strong>Periodo:</strong> {leader.periodStart || "?"} —{" "}
                    {leader.periodEnd || "?"}
                  </p>
                )}

                <p className="summary-preview">
                  {leader.summary
                    ? `${leader.summary.slice(0, 150)}...`
                    : "Haz clic para consultar el detalle histórico de su gobierno."}
                </p>

                <Link
                  to={`/mandatario/${encodeURIComponent(leader.id)}${
                    q ? `?q=${encodeURIComponent(q)}` : ""
                  }`}
                  className="btn-detail"
                >
                  Ver detalle de gobierno →
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}