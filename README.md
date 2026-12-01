# Presidentes de Colombia

Node + Express (backend con caché) · React + Vite (frontend) · nginx · Docker Compose. Datos: https://api-colombia.com

## Desplegar en Debian limpio
```bash
unzip presidentes-colombia.zip && cd presidentes-colombia
sudo bash setup-debian.sh      # instala Docker y levanta todo
```
Abre `http://IP_DEL_SERVIDOR`. Para actualizar: `docker compose up -d --build`. Logs: `docker compose logs -f`.

## Estructura
- `backend/src/index.js`: cliente de API Colombia (caché 24 h), agregación por presidente, estadística por región.
- `frontend/src/pages`: Home (línea de tiempo + buscador), President (ficha), Regions.
