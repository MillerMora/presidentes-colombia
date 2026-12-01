import express from "express";
import cors from "cors";
import {
  getAllUnifiedLeaders,
  fetchWikipediaDetail,
  fetchRegionsAndDepartments,
  searchDatosAbiertos,
} from "./services/govApis.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Salud del servicio
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, apis: ["api-colombia", "wikidata", "wikipedia-rest", "datos.gov.co-socrata", "historical-curated"] });
});

// Listado unificado: autoridades coloniales, independencia, Gran Colombia y mandatarios modernos
app.get("/api/leaders", async (req, res) => {
  try {
    const { role = "all", q = "", territory = "" } = req.query;
    const leaders = await getAllUnifiedLeaders({ role, q, territory });
    res.json({
      total: leaders.length,
      items: leaders,
    });
  } catch (error) {
    console.error("Error en /api/leaders:", error);
    res.status(500).json({ error: "No se pudieron consultar las APIs de mandatarios." });
  }
});

// Detalle de un mandatario + información ampliada de su gobierno desde Wikipedia y Datos Abiertos
app.get("/api/leaders/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const q = req.query.q || "";
    const leaders = await getAllUnifiedLeaders({ q });
    const leader = leaders.find((item) => item.id === id);

    if (!leader) {
      return res.status(404).json({ error: "Mandatario no encontrado." });
    }

    const [wikiDetail, openDatasets] = await Promise.all([
      fetchWikipediaDetail(leader.wikiTitle || leader.name),
      searchDatosAbiertos(`${leader.territory} ${leader.roleLabel}`),
    ]);

    res.json({
      ...leader,
      image: leader.image || wikiDetail?.thumbnail || null,
      governmentDetail: {
        subtitle: wikiDetail?.description || leader.roleLabel,
        extendedBio: wikiDetail?.extract || leader.summary || "Sin detalle adicional.",
        wikipediaUrl: wikiDetail?.wikipediaUrl || null,
        openDatasets,
      },
    });
  } catch (error) {
    console.error("Error en /api/leaders/:id:", error);
    res.status(500).json({ error: "Error obteniendo detalle de gobierno." });
  }
});

// Regiones y departamentos desde API Colombia
app.get("/api/territories", async (_req, res) => {
  try {
    const data = await fetchRegionsAndDepartments();
    res.json(data);
  } catch (error) {
    console.error("Error en /api/territories:", error);
    res.status(500).json({ error: "No se pudieron cargar regiones y departamentos." });
  }
});

app.listen(PORT, () => {
  console.log(`Backend ejecutándose en http://localhost:${PORT}`);
});