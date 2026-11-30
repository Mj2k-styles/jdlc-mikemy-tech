# jdlc-mikemy.tech

Site de **Mikemy Tech** — astuces code, IA et outils numériques pour étudiants et débutants, par Jean De La Croix MIKEMY NTSIBA.

🌐 https://jdlc-mikemy.tech

## Déploiement automatique
Chaque `git push` sur `main` envoie le site sur le VPS (workflow `.github/workflows/deploy.yml`).

Secrets à créer dans **Settings → Secrets and variables → Actions** :

| Secret | Valeur |
|---|---|
| `VPS_HOST` | `2.29.138.87` |
| `VPS_USER` | l'utilisateur SSH du serveur (ex. `deploy`) |
| `VPS_PATH` | `/var/www/jdlc-mikemy.tech/` |
| `VPS_SSH_KEY` | la clé SSH **privée** autorisée sur le serveur |

Configuration Nginx et DNS Cloudflare : voir `LISEZMOI.md`.
