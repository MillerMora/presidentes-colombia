import express from 'express';

const API = process.env.API_COLOMBIA_URL || 'https://api-colombia.com/api/v1';
const PORT = process.env.PORT || 3000;
const TTL = 24 * 60 * 60 * 1000; // los datos casi no cambian: cache de 24 h

/* ---------- Cliente de API Colombia con cache ---------- */
const cache = new Map();
const inflight = new Map();

async function get(path) {
  const hit = cache.get(path);
  if (hit && hit.exp > Date.now()) return hit.data;
  if (inflight.has(path)) return inflight.get(path);
  const p = fetch(API + path, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) })
    .then(async (r) => {
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      const data = await r.json();
      if (cache.size > 800) cache.clear();
      cache.set(path, { data, exp: Date.now() + TTL });
      return data;
    })
    .finally(() => inflight.delete(path));
  inflight.set(path, p);
  return p;
}
const safe = (path, fallback = null) => get(path).catch(() => fallback);
const memo = async (key, fn) => {
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return hit.data;
  const data = await fn();
  cache.set(key, { data, exp: Date.now() + TTL });
  return data;
};

/* ---------- Utilidades (la API a veces escribe "deparmentId") ---------- */
const arr = (x) => (Array.isArray(x) ? x : []);
const dep = (x) => x?.departmentId ?? x?.deparmentId ?? x?.department?.id ?? x?.city?.departmentId ?? null;
const cty = (x) => x?.cityId ?? x?.city?.id ?? null;
const yearOf = (d) => { if (!d) return null; const y = new Date(d).getFullYear(); return Number.isNaN(y) ? null : y; };
const full = (p) => [p.name, p.lastName].filter(Boolean).join(' ');

const context = () => memo('ctx', async () => {
  const [cities, departments, regions] = await Promise.all([get('/City'), get('/Department'), get('/Region')]);
  return { cities: arr(cities), departments: arr(departments), regions: arr(regions) };
});

function placeOf(p, c) {
  const city = c.cities.find((x) => x.id === cty(p)) || p.city || null;
  const department = c.departments.find((x) => x.id === dep(city)) || city?.department || null;
  const regionId = department?.regionId ?? department?.region?.id;
  const region = c.regions.find((x) => x.id === regionId) || department?.region || null;
  return { city, department, region };
}

function brief(p, c) {
  const { city, department, region } = placeOf(p, c);
  return {
    id: p.id, name: full(p), image: p.image || null, politicalParty: p.politicalParty || null,
    startYear: yearOf(p.startPeriodDate), endYear: yearOf(p.endPeriodDate),
    birth: { city: city?.name || null, department: department?.name || null, region: region?.name || null, regionId: region?.id ?? null },
  };
}

const allPresidents = () => memo('presidents', async () => {
  const [list, c] = await Promise.all([get('/President'), context()]);
  return arr(list).map((p) => brief(p, c)).sort((a, b) => (a.startYear ?? 0) - (b.startYear ?? 0));
});

/* Los de una ciudad primero; si no hay nada, los del departamento. */
function near(list, cityId, deptId, limit = 12) {
  const inCity = cityId ? arr(list).filter((x) => cty(x) === cityId) : [];
  if (inCity.length) return { scope: 'city', items: inCity.slice(0, limit) };
  const inDept = deptId ? arr(list).filter((x) => dep(x) === deptId) : [];
  return { scope: 'department', items: inDept.slice(0, limit) };
}

/* ---------- Estadística derivada: presidentes por región de nacimiento ---------- */
const regionStats = () => memo('regionStats', async () => {
  const list = await allPresidents();
  const groups = new Map();
  let unknown = 0;
  for (const p of list) {
    if (!p.birth.region) { unknown++; continue; }
    const g = groups.get(p.birth.region) || { region: p.birth.region, regionId: p.birth.regionId, count: 0, presidents: [], departments: {} };
    g.count++;
    g.presidents.push({ id: p.id, name: p.name, startYear: p.startYear });
    if (p.birth.department) g.departments[p.birth.department] = (g.departments[p.birth.department] || 0) + 1;
    groups.set(p.birth.region, g);
  }
  const total = list.length - unknown;
  const regions = [...groups.values()].sort((a, b) => b.count - a.count)
    .map((g, i) => ({ ...g, rank: i + 1, share: total ? Math.round((g.count / total) * 100) : 0 }));
  return { total, unknown, regions };
});

/* ---------- Rutas ---------- */
const app = express();
app.disable('x-powered-by');
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e.message);
  res.status(502).json({ error: 'No se pudo consultar API Colombia', detail: e.message });
});

app.get('/api/health', (_q, res) => res.json({ ok: true }));
app.get('/api/country', wrap(async (_q, res) => res.json(await get('/country/Colombia'))));
app.get('/api/presidents', wrap(async (_q, res) => res.json(await allPresidents())));

app.get('/api/presidents/search', wrap(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const list = await allPresidents();
  if (!q) return res.json(list);
  const remote = await safe(`/President/search/${encodeURIComponent(q)}`, []);
  const ids = new Set(arr(remote).map((p) => p.id));
  const n = q.toLowerCase();
  const hit = (p) => ids.has(p.id) || p.name.toLowerCase().includes(n) || (p.politicalParty || '').toLowerCase().includes(n)
    || (p.birth.city || '').toLowerCase().includes(n) || (p.birth.department || '').toLowerCase().includes(n);
  res.json(list.filter(hit));
}));

app.get('/api/presidents/year/:year', wrap(async (req, res) => {
  const list = await allPresidents();
  const remote = arr(await safe(`/President/year/${encodeURIComponent(req.params.year)}`, []));
  const ids = new Set(remote.map((p) => p.id));
  res.json(list.filter((p) => ids.has(p.id)));
}));

app.get('/api/stats/regions', wrap(async (_q, res) => res.json(await regionStats())));

app.get('/api/presidents/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  const [raw, c, list, stats] = await Promise.all([get(`/President/${id}`), context(), allPresidents(), regionStats()]);
  if (!raw || raw.id == null) return res.status(404).json({ error: 'Presidente no encontrado' });

  const { city, department, region } = placeOf(raw, c);
  const cityId = city?.id ?? null;
  const deptId = department?.id ?? null;
  const startYear = yearOf(raw.startPeriodDate);

  const [cityFull, deptFull, regionFull] = await Promise.all([
    cityId ? safe(`/City/${cityId}`) : null,
    deptId ? safe(`/Department/${deptId}`) : null,
    region?.id ? safe(`/Region/${region.id}`) : null,
  ]);

  const [attractions, dishes, airports, radios, naturalAreas, reservations, festivals, holidays] = await Promise.all([
    safe('/TouristicAttraction', []), safe('/TypicalDish', []), safe('/Airport', []), safe('/Radio', []),
    safe('/NaturalArea', []), safe('/IndigenousReservation', []),
    cityId ? safe(`/TraditionalFairAndFestival/${cityId}/city`, []) : [],
    startYear ? safe(`/Holiday/year/${startYear}`, []) : [],
  ]);

  // La radio llegó a Colombia hacia 1930; antes no tiene sentido mostrarla
  const era = { radio: startYear ? startYear >= 1930 : false, tv: startYear ? startYear >= 1954 : false };

  const sections = {
    attractions: near(attractions, cityId, deptId),
    dishes: near(dishes, null, deptId, 8),
    airports: near(airports, cityId, deptId, 6),
    radios: era.radio ? near(radios, cityId, deptId, 8) : { scope: 'none', items: [] },
    naturalAreas: near(naturalAreas, null, deptId, 8),
    reservations: near(reservations, null, deptId, 8),
    festivals: { scope: 'city', items: arr(festivals).slice(0, 8) },
    holidays: arr(holidays),
  };

  const i = list.findIndex((p) => p.id === id);
  const myRegion = stats.regions.find((r) => r.region === region?.name) || null;
  const filled = [raw.description, raw.image, raw.politicalParty, city, department,
    sections.attractions.items.length, sections.dishes.items.length, sections.airports.items.length,
    sections.festivals.items.length, myRegion].filter(Boolean).length;

  res.json({
    president: { ...raw, fullName: full(raw), startYear, endYear: yearOf(raw.endPeriodDate) },
    birth: { city: cityFull || city, department: deptFull || department, region: regionFull || region },
    sections, era,
    regionStats: myRegion ? { ...myRegion, total: stats.total } : null,
    neighbors: { prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null },
    completeness: Math.round((filled / 10) * 100),
  });
}));

app.listen(PORT, () => console.log(`Backend escuchando en :${PORT}`));
