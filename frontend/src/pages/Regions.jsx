import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRegionStats, regionColor } from '../api.js';

export default function Regions() {
  const [s, setS] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { getRegionStats().then(setS).catch(() => setError(true)); }, []);
  if (error) return <p className="state">No pudimos cargar las regiones.</p>;
  if (!s) return <p className="state">Cargando regiones…</p>;
  const max = Math.max(...s.regions.map((r) => r.count), 1);
  return (
    <section className="page">
      <h1>Presidentes por región de nacimiento</h1>
      <p className="lead">
        Es un conteo de nacimientos, no de popularidad: la API no tiene encuestas ni votos.
        Se cuentan {s.total} presidentes con lugar de nacimiento registrado{s.unknown ? ` (${s.unknown} sin dato)` : ''}.
      </p>
      {s.regions.map((r) => (
        <article key={r.region} className="region">
          <header>
            <h2>{r.region}</h2>
            <span>{r.count} presidentes · {r.share}%</span>
          </header>
          <div className="bar"><i style={{ width: `${(r.count / max) * 100}%`, background: regionColor(r.region) }} /></div>
          <p className="deps">
            {Object.entries(r.departments).sort((a, b) => b[1] - a[1]).map(([d, n]) => `${d} (${n})`).join(', ')}
          </p>
          <p className="names">
            {r.presidents.map((p, i) => (
              <span key={p.id}>{i ? ', ' : ''}<Link to={`/presidente/${p.id}`}>{p.name}</Link></span>
            ))}
          </p>
        </article>
      ))}
    </section>
  );
}
