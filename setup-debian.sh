#!/usr/bin/env bash
# Prepara un Debian limpio: instala Docker + Compose y levanta el sitio.
# Uso (como root o con sudo):  bash setup-debian.sh
set -euo pipefail
apt-get update && apt-get install -y curl ca-certificates unzip
curl -fsSL https://get.docker.com | sh
systemctl enable --now docker
docker compose up -d --build
echo "Listo: abre http://IP_DEL_SERVIDOR"
