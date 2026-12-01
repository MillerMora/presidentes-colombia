import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPresidents, period, regionColor } from '../api.js';

function Timeline({ list }) {
  const sorted = list.filter((p) => p.startYear);
  return (
    <div className="tape" role="list" aria-label="Línea de tiempo de presidentes">
      {sorted.map((p) => {
        const span = Math.max(1, (p.endYear ?? new Date().getFullYear()) - p.startYear);
        return (
          <Link key={p.id} role="listitem" to={`/presidente/${p.id}`} className="tape-item"
            style={{ width: Math.max(26, span * 14), background: regionColor(p.birth.region) }}
            title={`${p.name} · ${period(p)} · ${p.birth.city || 'lugar desconocido'}`}>
            <span>{p.name.split(' ').slice(-1)[0]}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [all, setAll] = useState([]);
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    getPresidents().then((d) => { setAll(d); setList(d); }).catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (!all.length) return;
    const t = setTimeout(() => getPresidents(q).then(setList).catch(() => setError(true)), 300);
    return () => clearTimeout(t);
  }, [q, all.length]);

  const regions = useMemo(() => [...new Set(all.map((p) => p.birth.region).filter(Boolean))], [all]);
  const shown = region ? list.filter((p) => p.birth.region === region) : list;

  if (error) return <p className="state">No pudimos cargar los presidentes. Intenta de nuevo en un momento.</p>;

  return (
    <>
      <section className="hero">
        <h1>Quiénes gobernaron Colombia y de dónde venían</h1>
        <p className="lead">Cada franja es un mandato. Su ancho es la duración y su color, la región donde nació.</p>
        <Timeline list={all} />
        <div className="legend">
          {regions.map((r) => (
            <button key={r} className={`chip ${region === r ? 'on' : ''}`} onClick={() => setRegion(region === r ? '' : r)}>
              <i style={{ background: regionColor(r) }} />{r}
            </button>
          ))}
        </div>
      </section>

      <section className="finder">
        <label htmlFor="q">Buscar presidente, partido o lugar de nacimiento</label>
        <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Por ejemplo: Bolívar, Conservador, Medellín" />
        <p className="count">{shown.length} {shown.length === 1 ? 'resultado' : 'resultados'}</p>
        <ul className="rows">
          {shown.map((p) => (
            <li key={p.id}>
              <Link to={`/presidente/${p.id}`}>
                {p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="noimg" />}
                <div>
                  <strong>{p.name}</strong>
                  <span>{period(p)}{p.politicalParty ? ` · ${p.politicalParty}` : ''}</span>
                </div>
                <em style={{ color: regionColor(p.birth.region) }}>
                  {p.birth.city ? `${p.birth.city}${p.birth.department ? `, ${p.birth.department}` : ''}` : 'Lugar de nacimiento sin registrar'}
                </em>
              </Link>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="state">Ningún presidente coincide. Prueba con otro nombre o quita el filtro de región.</p>}
      </section>
    </>
  );
}
