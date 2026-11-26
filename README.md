# EaseTask

**Le dossier de récolte, généré pour vous.**

EaseTask est une application web qui transforme les informations d'une exploitation agricole
(culture, surface, date de semis, sol, irrigation, budget) en un **dossier de récolte complet** :

- calendrier cultural daté (préparation → semis → entretien → récolte → séchage → vente) ;
- besoins calculés : semences, engrais NPK/urée, protection phytosanitaire, sacs, transport ;
- main-d'œuvre et matériel nécessaires, ajustés à la surface ;
- budget prévisionnel, revenu attendu, marge nette et rentabilité ;
- alertes agronomiques (irrigation inadaptée, semis hors saison, budget insuffisant…) ;
- export **PDF** prêt à imprimer et **CSV** pour vos calculs.

Interface en français, pensée pour les cultures d'Afrique de l'Ouest : maïs, mil, sorgho, arachide,
riz, niébé, oignon, tomate, manioc, pastèque, piment, gombo.

## Stack

| Couche    | Technologie                                              |
| --------- | -------------------------------------------------------- |
| Front     | React 19 + Vite + TypeScript + Tailwind CSS v4           |
| Back      | Express 5 (TypeScript, exécuté avec `tsx`)                |
| Base      | Neon Postgres (`@neondatabase/serverless`, HTTP)          |
| PDF       | PDFKit (génération serveur)                              |
| Auth      | JWT en cookie `httpOnly` + bcrypt                         |

## Démarrage rapide

```bash
npm install
npm run dev
```

- Front : http://localhost:5173
- API : http://localhost:8787

Sans configuration, l'application démarre en **mode démo mémoire** : les données sont perdues au
redémarrage, mais tout est fonctionnel. Un compte est pré-créé :

```
demo@easetask.sn / demo1234
```

## Connecter Neon Postgres

1. Créez un projet sur [console.neon.tech](https://console.neon.tech).
2. Ouvrez **Connect** et copiez la chaîne de connexion (`postgresql://…?sslmode=require`).
3. Copiez `.env.example` vers `.env` et renseignez `DATABASE_URL` :

```env
DATABASE_URL=postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/easetask?sslmode=require
JWT_SECRET=une-longue-chaine-aleatoire
SEED_DEMO=true
```

4. Redémarrez `npm run dev` (ou lancez `npm run db:init`).

Le schéma (`db/schema.sql`) est créé automatiquement au démarrage. Le compte de démonstration et
deux parcelles d'exemple sont insérés si `SEED_DEMO` n'est pas `false` — mettez-le à `false` en
production.

## Scripts

| Commande        | Rôle                                                     |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | API + front en parallèle (rechargement à chaud)           |
| `npm run build` | Vérification TypeScript (front + serveur) + build de production |
| `npm run typecheck` | Vérification TypeScript seule                    |
| `npm start`     | Serveur unique : API + `dist/` sur le port 8787           |
| `npm run db:init` | Vérifie la connexion Neon et crée les tables           |

Après `npm run build && npm start`, l'application complète est servie sur
http://localhost:8787.

## API

| Méthode | Route                    | Description                            |
| ------- | ------------------------ | -------------------------------------- |
| GET     | `/api/health`            | État du service et mode de stockage    |
| GET     | `/api/catalog`           | Catalogue des cultures                 |
| POST    | `/api/auth/register`     | Création de compte                     |
| POST    | `/api/auth/login`        | Connexion (cookie de session)          |
| POST    | `/api/auth/logout`       | Déconnexion                            |
| GET     | `/api/auth/me`           | Utilisateur courant                    |
| GET     | `/api/plans`             | Parcelles + résumés calculés           |
| POST    | `/api/plans`             | Créer une parcelle                     |
| POST    | `/api/plans/preview`     | Calculer sans enregistrer (aperçu)     |
| GET     | `/api/plans/:id`         | Détail + plan calculé                  |
| DELETE  | `/api/plans/:id`         | Supprimer                              |
| GET     | `/api/plans/:id/pdf`     | Dossier PDF                            |
| GET     | `/api/plans/:id/csv`     | Besoins + calendrier au format CSV     |

## Structure

```
db/schema.sql          Schéma PostgreSQL (Neon)
server/
  index.ts             Serveur Express, statique + SPA
  store.ts             Accès Neon + repli mémoire
  catalog.ts           Cultures, prix, cycles et moteur de calcul
  pdf.ts               Génération du dossier PDF
  csv.ts               Export CSV
  auth.ts              JWT, cookie, middleware
  routes/              Routes auth et parcelles
src/
  pages/               Landing, connexion, inscription, tableau de bord, assistant, détail
  components/          Navbar, footer, coquille d'auth, route protégée
  context/             Contexte d'authentification
  lib/                 Client API, types, formatage
```

## Notes

Les rendements, doses et prix sont des **références régionales indicatives**. Le dossier généré est
un outil de planification : faites-le valider par un technicien agricole avant tout engagement
financier important.
