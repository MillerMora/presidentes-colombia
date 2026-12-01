import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTerritories } from "../api";

export default function Regions() {
  const [regions, setRegions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTerritories()
      .then((data) => {
        setRegions(data.regions || []);
        setDepartments(data.departments || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="status-msg">Cargando regiones y departamentos...</p>;

  return (
    <section>
      <h2>Regiones y Departamentos de Colombia</h2>
      <p>
        Selecciona un departamento para consultar sus gobernadores, alcaldes y mandatarios
        vinculados vía API.
      </p>

      <div className="regions-block">
        <h3>Regiones Naturales ({regions.length})</h3>
        <div className="chips-row">
          {regions.map((r) => (
            <span key={r.id} className="region-chip">
              {r.name}
            </span>
          ))}
        </div>
      </div>

      <div className="cards-grid">
        {departments.map((dept) => (
          <article key={dept.id} className="leader-card">
            <h3>{dept.name}</h3>
            <p className="meta">
              <strong>Capital:</strong> {dept.cityCapital?.name || "N/D"}
            </p>
            <p className="meta">
              <strong>Población:</strong>{" "}
              {dept.population ? dept.population.toLocaleString("es-CO") : "N/D"}
            </p>
            <p className="summary-preview">
              {dept.description ? `${dept.description.slice(0, 130)}...` : ""}
            </p>
            <div className="card-actions">
              <Link
                to={`/?role=governor&territory=${encodeURIComponent(dept.name)}`}
                className="btn-detail"
              >
                Ver gobernadores →
              </Link>
              {dept.cityCapital?.name && (
                <Link
                  to={`/?role=mayor&territory=${encodeURIComponent(dept.cityCapital.name)}`}
                  className="btn-detail secondary"
                >
                  Alcaldes de {dept.cityCapital.name} →
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}