const j = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

export const getPresidents = (q = '') => j(q ? `/api/presidents/search?q=${encodeURIComponent(q)}` : '/api/presidents');
export const getPresident = (id) => j(`/api/presidents/${id}`);
export const getRegionStats = () => j('/api/stats/regions');
export const getCountry = () => j('/api/country');

const COLORS = { andina: '#2F4B7C', caribe: '#E3A72F', pacifica: '#3B6B5C', orinoquia: '#B23A48', amazonia: '#5E8C31', insular: '#7A5C99' };
export const regionColor = (name = '') => {
  const n = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const k = Object.keys(COLORS).find((c) => n.includes(c));
  return k ? COLORS[k] : '#9AA3AE';
};
export const period = (p) => `${p.startYear ?? '¿?'} – ${p.endYear ?? 'en ejercicio'}`;
