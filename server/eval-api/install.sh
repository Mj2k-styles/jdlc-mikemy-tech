#!/usr/bin/env bash
# Installe (ou met à jour) l'API des évaluations sur le VPS, à côté de Caddy.
# Usage, depuis la racine du dépôt cloné sur le VPS :  bash server/eval-api/install.sh
set -euo pipefail
cd "$(dirname "$0")"

CADDY=$(docker ps --format '{{.Names}} {{.Image}}' | awk 'tolower($2) ~ /caddy/ {print $1; exit}')
if [ -z "$CADDY" ]; then echo "❌ Conteneur Caddy introuvable (docker ps)."; exit 1; fi
NET=$(docker inspect "$CADDY" -f '{{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}' | awk '{print $1}')
echo "✓ Caddy : $CADDY  (réseau : $NET)"

if [ ! -f .env ]; then
  echo "ADMIN_TOKEN=$(openssl rand -hex 16)" > .env
  chmod 600 .env
  echo "✓ Code admin généré dans server/eval-api/.env"
fi
# shellcheck disable=SC1091
source .env

docker build -q -t eval-api . >/dev/null
docker rm -f eval-api >/dev/null 2>&1 || true
docker run -d --name eval-api --restart unless-stopped \
  --network "$NET" -e ADMIN_TOKEN="$ADMIN_TOKEN" \
  -v eval-data:/data eval-api >/dev/null
sleep 2
docker exec eval-api python -c "import urllib.request;print(urllib.request.urlopen('http://localhost:8000/api/eval/sante').read().decode())" \
  && echo "✓ API démarrée (conteneur eval-api, données dans le volume eval-data)"

CF=$(docker inspect "$CADDY" -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy/Caddyfile"}}{{.Source}}{{end}}{{end}}')
[ -z "$CF" ] && CF=$(docker inspect "$CADDY" -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy"}}{{.Source}}/Caddyfile{{end}}{{end}}')
echo
if [ -n "$CF" ] && grep -q "eval-api" "$CF" 2>/dev/null; then
  echo "✓ Caddy est déjà configuré pour /api/eval ($CF)"
else
  echo "➡️  Dernière étape : ajoute ces 3 lignes dans le bloc jdlc-mikemy.tech de ton Caddyfile${CF:+ ($CF)} :"
  echo
  echo "    handle /api/eval/* {"
  echo "        reverse_proxy eval-api:8000"
  echo "    }"
  echo
  echo "   puis recharge Caddy :  docker exec $CADDY caddy reload --config /etc/caddy/Caddyfile"
fi
echo
echo "🔑 Code admin (pour https://jdlc-mikemy.tech/evaluation/admin.html) : $ADMIN_TOKEN"
