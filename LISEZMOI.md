# jdlc-mikemy.tech — site Mikemy Tech

Site statique (HTML/CSS, aucune dépendance). Ouvre `index.html` dans ton navigateur pour le voir.

## Fichiers
- `index.html` : page d'accueil (liens, astuces, réalisations, à propos, contact)
- `404.html` : page d'erreur
- `assets/` : photo, logo, favicons, image de partage (og-image.jpg)
- `robots.txt`, `sitemap.xml` : référencement
- `_headers` : en-têtes de cache (utilisé seulement par Cloudflare Pages)

## Mise en ligne — option A : ton VPS (2.29.138.87) avec Nginx
1. Copier le dossier sur le VPS, par ex. dans `/var/www/jdlc-mikemy.tech/`
   (depuis ce PC : `scp -r * utilisateur@2.29.138.87:/var/www/jdlc-mikemy.tech/`)
2. Créer `/etc/nginx/sites-available/jdlc-mikemy.tech` :
   ```nginx
   server {
       listen 80;
       server_name jdlc-mikemy.tech www.jdlc-mikemy.tech;
       root /var/www/jdlc-mikemy.tech;
       index index.html;
       error_page 404 /404.html;
       location /assets/ { expires 7d; add_header Cache-Control "public"; }
       location / { try_files $uri $uri/ =404; }
   }
   ```
3. `sudo ln -s /etc/nginx/sites-available/jdlc-mikemy.tech /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx`
4. Dans Cloudflare → DNS : enregistrement **A** `@` → `2.29.138.87` (proxy orange activé)
   et **CNAME** `www` → `jdlc-mikemy.tech`.
5. Cloudflare → SSL/TLS : mode **Flexible** (ou **Full** si tu installes un certificat sur le VPS avec certbot).

## Mise en ligne — option B : Cloudflare Pages (sans serveur)
Cloudflare → Workers & Pages → Créer → Pages → « Importer des fichiers » → dépose ce dossier,
puis « Domaines personnalisés » → `jdlc-mikemy.tech`.

## À mettre à jour plus tard
- Quand la chaîne YouTube existe : retirer le badge « Bientôt » dans `index.html` (chercher `soon`).
