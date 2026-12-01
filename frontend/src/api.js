const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function fetchLeaders({ role = "all", q = "", territory = "" } = {}) {
  const params = new URLSearchParams();
  if (role && role !== "all") params.set("role", role);
  if (q.trim()) params.set("q", q.trim());
  if (territory.trim()) params.set("territory", territory.trim());

  const res = await fetch(`${API_BASE}/leaders?${params.toString()}`);
  if (!res.ok) throw new Error("Error cargando mandatarios");
  return res.json();
}

export async function fetchLeaderDetail(id, q = "") {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());

  const res = await fetch(`${API_BASE}/leaders/${encodeURIComponent(id)}?${params.toString()}`);
  if (!res.ok) throw new Error("Error cargando detalle del mandatario");
  return res.json();
}

export async function fetchTerritories() {
  const res = await fetch(`${API_BASE}/territories`);
  if (!res.ok) throw new Error("Error cargando regiones y departamentos");
  return res.json();
}