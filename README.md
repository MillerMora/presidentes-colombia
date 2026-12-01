# Archivo histórico de gobernantes del territorio colombiano

Aplicación React + Vite y backend Node/Express. Integra datos históricos de referencia con APIs públicas.

## Cobertura histórica

- **Colonia española:** autoridades de Santafé y de la Real Audiencia, virreyes de Nueva Granada y autoridades de la Reconquista. El catálogo curado es una selección inicial, no una lista exhaustiva de todos los gobernadores provinciales.
- **Independencia:** juntas y gobiernos provinciales, Provincias Unidas y dirigentes del periodo de la Reconquista.
- **Gran Colombia y transición (1819-1832):** presidente, vicepresidentes, encargados del ejecutivo y gobierno de facto, diferenciados por cargo.
- **República:** presidentes contemporáneos obtenidos de API Colombia; otros cargos y metadatos se enriquecen con Wikidata.

## Fuentes y APIs

- API Colombia: `https://api-colombia.com/api/v1/President`, regiones y departamentos.
- Wikidata Query Service: `https://query.wikidata.org/sparql` (datos comunitarios estructurados; puede devolver registros incompletos).
- Wikipedia REST API: `https://es.wikipedia.org/api/rest_v1/` (extractos e imágenes; fuente secundaria).
- Datos Abiertos Colombia / Socrata Catalog API: `https://api.us.socrata.com/api/catalog/v1/`.
- Catálogo histórico local: `backend/src/services/historicalLeaders.js`, usado para autoridades anteriores a las APIs modernas.

**Criterio histórico:** Colombia como república no existía durante el dominio español. Por ello, los cargos coloniales aparecen como autoridades del Nuevo Reino de Granada / Virreinato de Nueva Granada, no como presidentes de Colombia. Las fechas antiguas pueden ser aproximadas y deben contrastarse con documentación archivística.

## Ejecutar localmente

Terminal 1:
```bash
cd backend
npm install
npm start
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```

El frontend usa `/api` mediante el proxy de Vite; revisa `frontend/vite.config.js` para el destino del backend. Para Docker: `docker compose up --build`.
