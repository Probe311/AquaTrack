# Mise en ligne AquaTrack (FTP uniquement)

Déploiement par **FTP** : tu construis en local puis tu envoies le contenu de `dist/` sur ton hébergeur (o2switch = PHP + MySQL).

---

## 1. Build en local

```bash
npm install
npm run build
```

Le dossier `dist/` contient tout ce qu’il faut :

- `index.html` — page d’accueil
- `assets/` — JS et CSS
- `api/` — scripts PHP (connexion MySQL, endpoints)
- `data/` — catalogue espèces (species.json)
- `favicon.svg`

---

## 2. Envoi par FTP

1. Connecte-toi en FTP à ton hébergement (o2switch).
2. Va dans le dossier qui sert le site (souvent `public_html` ou un sous-dossier).
3. **Envoie tout le contenu de `dist/`** (pas le dossier `dist` lui-même) :
   - `index.html` à la racine
   - dossiers `assets/`, `api/`, `data/`
   - `favicon.svg`

Structure côté serveur :

```
public_html/   (ou ton dossier)
  index.html
  assets/
  api/
    config.php
    readings.php
    aquariums.php
    aquarium_stock.php
    health.php
  data/
    species.json
  favicon.svg
```

**Important** : enregistre les fichiers PHP en **UTF-8 sans BOM** (évite les 500 et réponses non-JSON).

---

## 3. Base MySQL et .env

- **Tables** : exécute une fois le script `api/init.sql` dans ta base (phpMyAdmin ou ligne de commande) pour créer les tables.
- **Connexion** : à la **racine du site** (même niveau que `index.html` et le dossier `api/`), crée un fichier **`.env`** avec :

```
DB_HOST=localhost
DB_USER=ton_utilisateur
DB_PASSWORD=ton_mot_de_passe
DB_NAME=ta_base
```

Le PHP dans `api/` lit ce `.env` pour se connecter à MySQL (plusieurs chemins sont testés : même niveau que `api/`, parent, grand-parent). Pas de Node.js, uniquement PHP + MySQL.

Si tu as une erreur 500 ou « Database connection failed » :

1. Ouvre **https://ton-site.fr/api/health.php?debug=1** : la réponse contient `debug.env_found` (fichier .env lu ?), `debug.db_name_set` (base configurée ?) et en cas d’échec MySQL le message exact dans `debug.connect_error`.
2. Vérifie que le `.env` est au même niveau que le dossier `api/` (comme sur ton FTP).
3. Sur o2switch, vérifie dans le panneau (cPanel / MySQL) le **nom exact du serveur MySQL** : parfois ce n’est pas `localhost` mais un host du type `mysql.tondomaine.com` ou une adresse indiquée dans la fiche de la base. Mets cette valeur dans `DB_HOST` dans le `.env`.
4. Vérifie `DB_USER`, `DB_PASSWORD` et `DB_NAME` (souvent préfixés, ex. `julienv_AquaTrack`).

---

## 4. Vérifier

1. **Santé de l’API** : ouvre `https://ton-site.fr/api/health.php` dans le navigateur. Tu dois voir `{"ok":true,"db":true}`. Si `ok: false` ou `db: false`, le message `error` indique la cause (connexion, .env manquant, etc.).
2. **Application** : ouvre l’URL de ton site. L’app charge les données depuis la base MySQL via les scripts dans `api/`.

**Rappel** : exécute **une seule fois** le script `api/init.sql` sur ta base pour créer les tables `aquariums`, `readings`, `aquarium_stock`. Si la home affiche « Database error » ou 500 sur les relevés, c’est en général que les tables n’existent pas encore : exécute `api/init.sql` dans phpMyAdmin (ou en ligne de commande) sur la base indiquée dans ton `.env`.

---

## Récapitulatif

| Élément        | À faire |
|----------------|--------|
| Fichiers       | Contenu de `dist/` envoyé par FTP |
| Base MySQL     | Créer les tables avec `api/init.sql` |
| Connexion BDD  | Fichier `.env` à la racine du site |
| Node.js        | Aucun (uniquement en local pour le build) |
