import { getCuratedHistoricalLeaders } from "./historicalLeaders.js";
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 horas
const cache = new Map();

const USER_AGENT = "ColombiaMandatariosApp/2.0 (proyecto-educativo)";

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  return data;
}

function normalizeText(text = "") {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function extractWikiTitleFromUrl(url) {
  if (!url) return null;
  const parts = url.split("/wiki/");
  return parts[1] ? decodeURIComponent(parts[1]) : null;
}

/**
 * 1. API Colombia: Presidentes oficiales
 */
export async function fetchPresidentsFromApiColombia() {
  const key = "api_colombia_presidents";
  const cached = getCached(key);
  if (cached) return cached;

  const res = await fetch("https://api-colombia.com/api/v1/President");
  if (!res.ok) throw new Error(`Error API Colombia President: ${res.status}`);
  const data = await res.json();

  const normalized = data.map((p) => {
    const fullName = `${p.name || ""} ${p.lastName || ""}`.trim();
    return {
      id: `pres-${p.id}`,
      sourceId: String(p.id),
      source: "api-colombia",
      roleType: "president",
      roleLabel: "Presidente de Colombia",
      name: fullName,
      aliases: [],
      territory: "Colombia",
      periodStart: p.startPeriodDate || "",
      periodEnd: p.endPeriodDate || "Actualidad",
      party: p.politicalParty || "Sin registro",
      image: p.image || null,
      summary: p.description || "",
      wikiTitle: fullName.replace(/\s+/g, "_"),
    };
  });

  return setCached(key, normalized);
}

/**
 * 2. API Colombia: Regiones y Departamentos
 */
export async function fetchRegionsAndDepartments() {
  const key = "api_colombia_regions_depts";
  const cached = getCached(key);
  if (cached) return cached;

  const [regRes, deptRes] = await Promise.all([
    fetch("https://api-colombia.com/api/v1/Region"),
    fetch("https://api-colombia.com/api/v1/Department"),
  ]);

  const regions = regRes.ok ? await regRes.json() : [];
  const departments = deptRes.ok ? await deptRes.json() : [];

  return setCached(key, { regions, departments });
}

/**
 * 3. Wikidata SPARQL: Gobernadores, Alcaldes, Virreyes y Presidentes (con apodos P1449)
 */
export async function fetchWikidataColombianLeaders() {
  const key = "wikidata_colombian_leaders_v2";
  const cached = getCached(key);
  if (cached) return cached;

  // Consulta cargos (P39) cuyo país (P17) sea Colombia (Q739), incluyendo subtipos de gobernador, alcalde y presidente
  const sparql = `
    SELECT DISTINCT ?person ?personLabel ?personDescription ?roleLabel ?territoryLabel ?start ?end ?image ?articleEs
      (GROUP_CONCAT(DISTINCT ?alias; separator=" | ") AS ?aliases)
    WHERE {
      ?person wdt:P31 wd:Q5 ;
              p:P39 ?stmt .
      ?stmt ps:P39 ?role .
      ?role wdt:P17 wd:Q739 .

      VALUES ?roleClass {
        wd:Q853475   # Presidente de Colombia
        wd:Q132050   # Gobernador
        wd:Q30185    # Alcalde
        wd:Q1520223  # Cargo ejecutivo / jefe de gobierno
      }
      ?role wdt:P279* ?roleClass .

      OPTIONAL { ?stmt pq:P580 ?start . }
      OPTIONAL { ?stmt pq:P582 ?end . }
      OPTIONAL { ?role wdt:P1001 ?territory . }
      OPTIONAL { ?person wdt:P18 ?image . }
      OPTIONAL { ?person wdt:P1449 ?alias . }
      OPTIONAL {
        ?articleEs schema:about ?person ;
                   schema:isPartOf <https://es.wikipedia.org/> .
      }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
    }
    GROUP BY ?person ?personLabel ?personDescription ?roleLabel ?territoryLabel ?start ?end ?image ?articleEs
    LIMIT 350
  `;

  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/sparql-results+json",
      "User-Agent": USER_AGENT,
    },
  });

  if (!res.ok) return [];
  const json = await res.json();

  const items = (json.results?.bindings || []).map((row, index) => {
    const qid = row.person?.value?.split("/").pop() || `wd-${index}`;
    const roleText = row.roleLabel?.value || "Mandatario";
    const normRole = normalizeText(roleText);

    let roleType = "other";
    if (normRole.includes("president")) roleType = "president";
    else if (normRole.includes("gobernador")) roleType = "governor";
    else if (normRole.includes("alcalde")) roleType = "mayor";

    const wikiUrl = row.articleEs?.value || null;
    const rawAliases = row.aliases?.value
      ? row.aliases.value.split(" | ").filter(Boolean)
      : [];

    return {
      id: `wd-${qid}-${index}`,
      sourceId: qid,
      source: "wikidata",
      roleType,
      roleLabel: roleText,
      name: row.personLabel?.value || "Sin nombre",
      aliases: rawAliases,
      territory: row.territoryLabel?.value || "Colombia",
      periodStart: row.start?.value ? row.start.value.slice(0, 10) : "",
      periodEnd: row.end?.value ? row.end.value.slice(0, 10) : "",
      party: "Consultar biografía",
      image: row.image?.value || null,
      summary: row.personDescription?.value || "",
      wikiTitle: extractWikiTitleFromUrl(wikiUrl),
    };
  });

  return setCached(key, items);
}

/**
 * 4. Wikipedia REST + MediaWiki Search API (permite encontrar por apodos como "mascahochas")
 */
export async function searchWikipediaColombia(term) {
  const cleanTerm = term.trim();
  if (!cleanTerm) return [];

  const key = `wiki_search_${normalizeText(cleanTerm)}`;
  const cached = getCached(key);
  if (cached) return cached;

  const query = `${cleanTerm} Colombia gobierno presidente gobernador alcalde`;
  const url = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&utf8=1&srlimit=10`;

  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return [];
  const json = await res.json();

  const hits = (json.query?.search || []).map((hit) => ({
    id: `wiki-${hit.pageid}`,
    sourceId: String(hit.pageid),
    source: "wikipedia",
    roleType: "other",
    roleLabel: "Figura / Mandatario histórico",
    name: hit.title,
    aliases: [cleanTerm],
    territory: "Colombia",
    periodStart: "",
    periodEnd: "",
    party: "Ver detalle histórico",
    image: null,
    summary: hit.snippet.replace(/<[^>]+>/g, ""),
    wikiTitle: hit.title.replace(/\s+/g, "_"),
  }));

  return setCached(key, hits);
}

/**
 * 5. Detalle extendido desde Wikipedia REST API (extracto completo de gobierno y retrato)
 */
export async function fetchWikipediaDetail(title) {
  if (!title) return null;
  const key = `wiki_detail_${normalizeText(title)}`;
  const cached = getCached(key);
  if (cached) return cached;

  const summaryUrl = `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    title
  )}`;
  const res = await fetch(summaryUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;

  const data = await res.json();
  const detail = {
    title: data.title,
    description: data.description || "",
    extract: data.extract || "",
    thumbnail: data.thumbnail?.source || data.originalimage?.source || null,
    wikipediaUrl: data.content_urls?.desktop?.page || null,
  };

  return setCached(key, detail);
}

/**
 * 6. Datos Abiertos Colombia (datos.gov.co): Programas de gobierno / registros públicos
 */
export async function searchDatosAbiertos(queryText) {
  if (!queryText) return [];
  const key = `datos_gov_${normalizeText(queryText)}`;
  const cached = getCached(key);
  if (cached) return cached;

  // Catálogo oficial de Datos Abiertos Colombia (Socrata Discovery API)
  const url = `https://api.us.socrata.com/api/catalog/v1?domains=www.datos.gov.co&q=${encodeURIComponent(
    queryText
  )}&limit=5`;

  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();

  const datasets = (json.results || []).map((r) => ({
    name: r.resource?.name || "Conjunto de datos",
    description: r.resource?.description || "",
    link: r.permalink || "https://www.datos.gov.co",
    updatedAt: r.resource?.updatedAt || null,
  }));

  return setCached(key, datasets);
}

/**
 * Catálogo unificado con búsqueda por nombre, territorio, cargo y apodos
 */
export async function getAllUnifiedLeaders({ role = "all", q = "", territory = "" } = {}) {
  const [presidents, wikidataLeaders] = await Promise.all([
    fetchPresidentsFromApiColombia().catch(() => []),
    fetchWikidataColombianLeaders().catch(() => []),
  ]);

  // Evita duplicar presidentes que ya vienen completos desde API Colombia
  const presidentNames = new Set(presidents.map((p) => normalizeText(p.name)));
  const filteredWikidata = wikidataLeaders.filter(
    (w) => !(w.roleType === "president" && presidentNames.has(normalizeText(w.name)))
  );

  let combined = [...getCuratedHistoricalLeaders(), ...presidents, ...filteredWikidata];

  // Si hay búsqueda textual (por ejemplo un apodo como "mascahochas"), complementa en vivo con Wikipedia
  if (q && q.trim().length >= 3) {
    const wikiMatches = await searchWikipediaColombia(q).catch(() => []);
    const existingNames = new Set(combined.map((item) => normalizeText(item.name)));
    for (const hit of wikiMatches) {
      if (!existingNames.has(normalizeText(hit.name))) {
        combined.push(hit);
      }
    }
  }

  if (role && role !== "all") {
    combined = combined.filter((item) => item.roleType === role);
  }

  if (territory && territory.trim()) {
    const normTerr = normalizeText(territory);
    combined = combined.filter((item) =>
      normalizeText(item.territory).includes(normTerr)
    );
  }

  if (q && q.trim()) {
    const normQ = normalizeText(q);
    combined = combined.filter((item) => {
      const haystack = normalizeText(
        [
          item.name,
          item.roleLabel,
          item.territory,
          item.party,
          item.summary,
          ...(item.aliases || []),
        ].join(" ")
      );
      return haystack.includes(normQ);
    });
  }

  return combined;
}