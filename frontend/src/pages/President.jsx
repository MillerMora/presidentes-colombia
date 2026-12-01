import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPresident, period, regionColor } from '../api.js';

const scopeText = (s, city, dept) => (s === 'city' ? `de ${city || 'su ciudad natal'}` : `de ${dept || 'su departamento'}`);
const img = (x) => x.images?.[0] || x.imageUrl || x.image || null;

function Block({ title, note, children }) {
  return (
    <section className="block">
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
    </section>
  );
}

export default function President() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setD(null); setError(false); window.scrollTo(0, 0);
    getPresident(id).then(setD).catch(() => setError(true));
  }, [id]);

  if (error) return <p className="state">No encontramos a este presidente. <Link to="/">Volver a la lista</Link></p>;
  if (!d) return <p className="state">Cargando…</p>;

  const { president: p, birth, sections: s, era, regionStats: rs, neighbors, completeness } = d;
  const cityName = birth.city?.name, deptName = birth.department?.name, regionName = birth.region?.name;
  const facts = [['Habitantes', birth.city?.population], ['Superficie (km²)', birth.city?.surface], ['Código postal', birth.city?.postalCode]]
    .filter(([, v]) => v);
  const color = regionColor(regionName);

  return (
    <article className="page">
      <Link to="/" className="back">Todos los presidentes</Link>

      <header className="pres-head" style={{ borderColor: color }}>
        {p.image && <img src={p.image} alt={p.fullName} />}
        <div>
          <h1>{p.fullName}</h1>
          <p className="meta">{period(p)}{p.politicalParty ? ` · ${p.politicalParty}` : ''}</p>
          <p className="meta">{cityName ? `Nació en ${cityName}${deptName ? `, ${deptName}` : ''}` : 'Lugar de nacimiento sin registrar'}{regionName ? ` · región ${regionName}` : ''}</p>
          <p className="complete" title="Cuántos de los datos buscados existen en la API para este presidente">
            Información disponible: {completeness}%
          </p>
        </div>
      </header>

      {p.description && <Block title="Su historia"><p className="prose">{p.description}</p></Block>}

      {(cityName || birth.department?.description) && (
        <Block title={`Dónde nació: ${cityName || deptName}`}>
          {birth.city?.description && <p className="prose">{birth.city.description}</p>}
          {!!facts.length && <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{Number(v).toLocaleString('es-CO')}</dd></div>)}</dl>}
          {birth.department?.description && <><h3>{deptName}</h3><p className="prose">{birth.department.description}</p></>}
          {birth.region?.description && <><h3>Región {regionName}</h3><p className="prose">{birth.region.description}</p></>}
        </Block>
      )}

      {rs && (
        <Block title="Qué tanto pesa su región" note="Presidentes nacidos allí, según los datos de la API. No mide popularidad electoral.">
          <p className="prose">
            {regionName} ocupa el puesto {rs.rank} con {rs.count} de {rs.total} presidentes ({rs.share}%).
          </p>
          <div className="bar"><i style={{ width: `${rs.share}%`, background: color }} /></div>
          <p className="names">Otros nacidos en la región: {rs.presidents.filter((x) => x.id !== p.id).slice(0, 12).map((x, i) => (
            <span key={x.id}>{i ? ', ' : ''}<Link to={`/presidente/${x.id}`}>{x.name}</Link></span>
          ))}</p>
        </Block>
      )}

      {!!s.attractions.items.length && (
        <Block title={`Lugares para conocer ${scopeText(s.attractions.scope, cityName, deptName)}`}>
          <ul className="tiles">{s.attractions.items.map((a) => (
            <li key={a.id}>{img(a) && <img src={img(a)} alt="" loading="lazy" />}<strong>{a.name}</strong>
              {a.description && <span>{a.description.slice(0, 140)}{a.description.length > 140 ? '…' : ''}</span>}</li>
          ))}</ul>
        </Block>
      )}

      {!!s.festivals.items.length && (
        <Block title={`Ferias y fiestas de ${cityName}`}>
          <ul className="plain">{s.festivals.items.map((f) => <li key={f.id}><strong>{f.name}</strong>{f.description ? ` — ${f.description.slice(0, 140)}` : ''}</li>)}</ul>
        </Block>
      )}

      {!!s.dishes.items.length && (
        <Block title={`Platos típicos ${scopeText('department', cityName, deptName)}`}>
          <ul className="tiles">{s.dishes.items.map((x) => (
            <li key={x.id}>{img(x) && <img src={img(x)} alt="" loading="lazy" />}<strong>{x.name}</strong>
              {x.description && <span>{x.description.slice(0, 120)}{x.description.length > 120 ? '…' : ''}</span>}</li>
          ))}</ul>
        </Block>
      )}

      {!!s.naturalAreas.items.length && (
        <Block title={`Áreas naturales ${scopeText('department', cityName, deptName)}`}>
          <ul className="plain">{s.naturalAreas.items.map((n) => <li key={n.id}>{n.name}</li>)}</ul>
        </Block>
      )}

      {!!s.reservations.items.length && (
        <Block title={`Resguardos indígenas ${scopeText('department', cityName, deptName)}`}>
          <ul className="plain">{s.reservations.items.map((r) => <li key={r.id}>{r.name}</li>)}</ul>
        </Block>
      )}

      {!!s.airports.items.length && (
        <Block title={`Aeropuertos ${scopeText(s.airports.scope, cityName, deptName)}`}
          note="Son los aeropuertos que existen hoy; la API no dice cuáles usó el presidente.">
          <ul className="plain">{s.airports.items.map((a) => (
            <li key={a.id}><strong>{a.name}</strong>{a.iataCode ? ` (${a.iataCode})` : ''}{a.type ? ` — ${a.type}` : ''}</li>
          ))}</ul>
        </Block>
      )}

      {era.radio && !!s.radios.items.length && (
        <Block title={`Emisoras ${scopeText(s.radios.scope, cityName, deptName)}`} note="Emisoras actuales; el presidente asumió cuando ya había radio en Colombia.">
          <ul className="plain">{s.radios.items.map((r) => <li key={r.id}>{r.name}{r.frequency ? ` — ${r.frequency}` : ''}</li>)}</ul>
        </Block>
      )}

      {!!s.holidays.length && (
        <Block title={`Festivos del año en que asumió (${p.startYear})`}>
          <ul className="plain two">{s.holidays.map((h, i) => <li key={i}>{h.name}{h.date ? ` — ${new Date(h.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', timeZone: 'UTC' })}` : ''}</li>)}</ul>
        </Block>
      )}

      <Block title="Lo que esta API no registra">
        <p className="prose muted">
          Estudios, viajes, aerolíneas, aviones y normas firmadas por cada presidente no existen en API Colombia,
          por eso no aparecen aquí. Las secciones sin datos se ocultan solas, sobre todo en presidentes antiguos.
        </p>
      </Block>

      <nav className="pager">
        {neighbors.prev ? <Link to={`/presidente/${neighbors.prev.id}`}>← {neighbors.prev.name}</Link> : <span />}
        {neighbors.next ? <Link to={`/presidente/${neighbors.next.id}`}>{neighbors.next.name} →</Link> : <span />}
      </nav>
    </article>
  );
}
