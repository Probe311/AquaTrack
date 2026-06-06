# API & base de données

## Fichiers PHP

- Enregistrer tous les fichiers en **UTF-8 sans BOM** pour éviter des réponses 500 ou non-JSON.

## Initialisation MySQL (o2switch)

1. Dans phpMyAdmin (ou en ligne de commande), sélectionnez la base (ex. `julienv_AquaTrack`).
2. Exécutez **une fois** le script `init.sql` présent dans ce dossier pour créer les tables `aquariums`, `readings`, `aquarium_stock`.

## Configuration

- Les variables de connexion sont lues depuis le fichier **.env** à la racine du projet (ou à la racine du site en production, au même niveau que le dossier `api`). Plusieurs chemins sont testés (parent, grand-parent).
- Contenu attendu : `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.

## Santé de l’API

- **GET /api/health.php** : vérifie PHP et la connexion MySQL. Réponse `{"ok":true,"db":true}` si tout va bien, sinon `{"ok":false,"db":false,"error":"..."}`. À utiliser en premier en cas d’erreur 500.

## Relevés et CO₂

La table `readings` stocke tous les paramètres, dont `kh`, `ph` et `co2`.

Le **CO₂ est calculé côté client** (formule `3 × KH × 10^(7 − pH)`) avant l'envoi POST ; l'API enregistre la valeur telle quelle, sans recalcul serveur. Voir [`utils/waterParams.ts`](../utils/waterParams.ts).

## Déploiement

- Après `npm run build`, le dossier `dist/` contient l’app React et `dist/api/` les scripts PHP (dont `health.php`).
- En production, placez le fichier `.env` à la racine du site (même niveau que `api/`).
