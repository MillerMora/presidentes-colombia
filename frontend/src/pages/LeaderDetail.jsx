import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { fetchLeaderDetail } from "../api";

export default function LeaderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";

  const [leader, setLeader] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLeaderDetail(id, q)
      .then((data) => {
        if (active) setLeader(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Error al cargar el detalle");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, q]);

  if (loading) return <p className="status-msg">Cargando ficha de gobierno...</p>;
  if (error) return <p className="status-msg error">{error}</p>;
  if (!leader) return <p className="status-msg">No se encontró información.</p>;

  const detail = leader.governmentDetail || {};

  return (
    <article className="detail-card">
      <Link to="/" className="back-link">
        ← Volver al explorador
      </Link>

      <div className="detail-top">
        {leader.image && (
          <img src={leader.image} alt={leader.name} className="detail-photo" />
        )}
        <div>
          <span className={`badge badge-${leader.roleType}`}>{leader.roleLabel}</span>
          <h2>{leader.name}</h2>
          <p className="subtitle">{detail.subtitle}</p>

          {leader.aliases?.length > 0 && (
            <p className="aliases">
              <strong>Apodos / Referencias:</strong> {leader.aliases.join(", ")}
            </p>
          )}

          <ul className="facts-list">
            <li>
              <strong>Territorio:</strong> {leader.territory}
            </li>
            <li>
              <strong>Periodo de gobierno:</strong> {leader.periodStart || "No registrado"} —{" "}
              {leader.periodEnd || "No registrado"}
            </li>
            <li>
              <strong>Partido / Filiación:</strong> {leader.party}
            </li>
            <li>
              <strong>Fuente primaria:</strong> {leader.source}
            </li>
          </ul>
        </div>
      </div>

      <section className="detail-section">
        <h3>Contexto y gestión de gobierno</h3>
        <p className="extended-bio">{detail.extendedBio}</p>
        {detail.wikipediaUrl && (
          <a
            href={detail.wikipediaUrl}
            target="_blank"
            rel="noreferrer"
            className="external-link"
          >
            Leer artículo completo en Wikipedia ↗
          </a>
        )}
      </section>

      {detail.openDatasets?.length > 0 && (
        <section className="detail-section">
          <h3>Conjuntos de datos relacionados en Datos Abiertos (datos.gov.co)</h3>
          <ul className="datasets-list">
            {detail.openDatasets.map((ds, idx) => (
              <li key={idx}>
                <a href={ds.link} target="_blank" rel="noreferrer">
                  <strong>{ds.name}</strong>
                </a>
                {ds.description && <p>{ds.description.slice(0, 180)}...</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}