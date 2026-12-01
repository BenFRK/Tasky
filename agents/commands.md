# Commandes et environnement

> Statut : `PROPOSÉ` — à confirmer au fur et à mesure de l'implémentation.
> **Toute modification de script met ce fichier à jour.**

## Prérequis

- Node.js 20+
- npm (ou pnpm si l'on change d'avis — à consigner ici le jour où c'est fait)

## Installation (depuis la racine)

Le dépôt est un workspace npm (`backend`, `frontend`, `shared`) :

```bash
npm install          # installe les trois packages et lie @kanban/shared
```

`shared/` n'a **aucune étape de build** : c'est un package de types, résolu directement en
TypeScript via le lien du workspace (`node_modules/@kanban/shared` → `shared/`).

Scripts de confort à la racine, disponibles dès que les deux applications existent :

| Script | Effet |
| --- | --- |
| `npm run dev:api` | `npm run start:dev --workspace backend` |
| `npm run dev:web` | `npm run dev --workspace frontend` |

`package-lock.json` est versionné : il fige l'arbre de dépendances commun aux trois packages.

## Backend (`backend/`)

```bash
cd backend
cp .env.example .env  # DATABASE_URL, PORT, CORS_ORIGIN

# base de données
npx prisma migrate dev --name init
npx prisma db seed

# développement (port 3001)
npm run start:dev

# vérification de production
npm run build && npm run start:prod

# tests
npm run test          # unitaires
npm run test:e2e      # e2e (Jest + Supertest)
```

**Piège** — la clé `prisma.seed` du `package.json` backend est dépréciée depuis Prisma 6.x
(avertissement à chaque commande) ; elle fonctionne jusqu'à Prisma 7. Le jour où l'on monte de
version, la remplacer par un `prisma.config.ts`.

**Piège** — `tsconfig.json` du backend restreint `include` à `src/**/*.ts` : sans cela,
`prisma/seed.ts` entre dans le build et la sortie devient `dist/src/main.js` au lieu de
`dist/main.js`, cassant `npm run start:prod` (`node dist/main`).

## Frontend (`frontend/`)

```bash
cd frontend
npm run dev           # http://localhost:3000
npm test              # Jest/Vitest + Testing Library
npm run build         # vérifie le build Next.js
```

Le front importe les types via `@kanban/shared`. Si Next.js refuse un jour de résoudre le
package, la solution de repli est `transpilePackages: ['@kanban/shared']` — à documenter ici
le jour où c'est fait.

## Ordre de démarrage

1. Backend (migrations + seed + `start:dev`).
2. Frontend.
Le front affiche un état d'erreur explicite si l'API ne répond pas — c'est un comportement
attendu, pas un bug.

## Variables d'environnement

`backend/.env`

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | Connexion Prisma |
| `PORT` | `3001` | Port de l'API |
| `CORS_ORIGIN` | `http://localhost:3000` | Origine autorisée |

`frontend/.env.local`

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Base URL de l'API |

Les deux `.env.example` correspondants doivent être versionnés et tenus à jour.

## Vérifications rapides

```bash
curl http://localhost:3001/docs-json   # schéma OpenAPI
open http://localhost:3001/docs        # interface Swagger
curl http://localhost:3001/users
curl "http://localhost:3001/tasks?status=TODO&search=rapport"
curl -X PATCH http://localhost:3001/tasks/<id> -H 'Content-Type: application/json' -d '{"status":"DONE"}'
```
