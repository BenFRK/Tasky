# Tasky — mini tableau de tâches Kanban

API REST **NestJS + Prisma + SQLite** et interface **Next.js + Zustand** pour un board à trois
colonnes (À faire, En cours, Terminé).

> **État du projet.** Terminé. API complète et testée (10 tests) ; interface fonctionnelle
> (board à trois colonnes, création/modification, déplacement, suppression confirmée,
> recherche et filtre, états de chargement/erreur/vide) et testée (8 tests). Parcours complet
> vérifié dans le navigateur, y compris en mise en page mobile (375 px). Côté bonus, seule la
> documentation Swagger est traitée (`/docs`) ; les autres restent à faire, voir « Ce que je
> ferais avec plus de temps ».

**Stack imposée respectée :** Next.js (App Router), React, TypeScript, Zustand · NestJS,
TypeScript · base relationnelle via Prisma (SQLite ici, PostgreSQL en changeant une ligne).

## Structure

```
.
├── backend/        API NestJS (modules tasks, users, prisma, health)
├── frontend/       Next.js App Router
│   ├── app/        layout, page unique, styles Tailwind
│   ├── lib/        api (seul point HTTP), validate, format, constants, cn
│   └── store/      taskStore.ts (Zustand : état + actions + sélecteurs)
├── shared/         types partagés front/back (types uniquement, sans build)
├── agents/         documentation de travail destinée aux agents IA
├── AGENTS.md       protocole imposé aux agents qui interviennent sur le dépôt
└── package.json    monorepo npm workspaces
```

## Prérequis

- Node.js ≥ 20 (testé avec 20.20.2) et npm ≥ 10.

## Installation

```bash
git clone https://github.com/BenFRK/Tasky.git && cd Tasky
npm install                       # installe les workspaces (racine)
cp backend/.env.example backend/.env
npm run prisma:migrate --workspace backend   # crée backend/prisma/dev.db
npm run db:seed --workspace backend          # 4 utilisateurs, 8 tâches
```

Le seed est **idempotent** (identifiants fixes + `upsert`) : il peut être relancé sans créer de
doublons.

## Variables d'environnement

`backend/.env` (modèle versionné : `backend/.env.example`) et, si besoin, `frontend/.env`
(modèle : `frontend/.env.example`).

| Fichier | Variable | Exemple | Rôle |
| --- | --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | `file:./dev.db` | base SQLite ; chemin relatif au dossier `prisma/` |
| `backend/.env` | `PORT` | `3001` | port d'écoute de l'API |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:3000` | origines autorisées, séparées par des virgules |
| `frontend/.env` | `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | URL de l'API appelée par le navigateur |

`.env` et `*.db` sont ignorés par Git : la base se recrée avec la migration et le seed.

## Lancer

```bash
npm run dev:api   # API en watch sur http://localhost:3001
npm run dev:web   # interface sur http://localhost:3000
```

Les deux terminaux sont nécessaires : l'interface appelle l'API sur le port 3001.
Vérification rapide : `GET http://localhost:3001/health` → `{"status":"ok"}`.

Documentation interactive de l'API : **http://localhost:3001/docs** (schéma OpenAPI brut sur
`/docs-json`). Elle est générée depuis les contrôleurs et les DTO, et permet d'essayer les
routes directement.

## Tester

```bash
npm test         --workspace backend   # 5 tests unitaires (Prisma mocké, sans base)
npm run test:e2e --workspace backend   # 5 tests e2e (Jest + Supertest)
npm test         --workspace frontend  # 8 tests (store Zustand + TaskCard, API mockée)
```

Les tests e2e utilisent une base **dédiée** `backend/prisma/test.db`, recréée à chaque
exécution puis supprimée : la base de développement n'est jamais touchée.

## Modèle de données

`User` — `id`, `name`, `email` (unique), `createdAt`. Une tâche peut lui être liée, ou à
personne.

`Task` — `id`, `title` (1–120 caractères), `description` (≤ 2000, optionnelle), `status`
(`TODO` | `IN_PROGRESS` | `DONE`, défaut `TODO`), `priority` (`LOW` | `MEDIUM` | `HIGH`,
défaut `MEDIUM`), `assigneeId` (optionnel, `SetNull` à la suppression de l'utilisateur),
`createdAt`, `updatedAt`. Index sur `status` et `assigneeId`, les deux colonnes filtrées.

Règles de validation : `class-validator` côté API, **et** validation pure côté client pour un
retour immédiat. Le titre est trimé avant validation, une chaîne vide est refusée.

## API

| Méthode | Route | Corps / query | Réponse | Erreurs |
| --- | --- | --- | --- | --- |
| `GET` | `/tasks` | `?status=` `?assigneeId=` (`id` ou `none`) `?search=` | `200` liste (tri `createdAt` décroissant) | `400` filtre invalide |
| `GET` | `/tasks/:id` | — | `200` tâche | `404` |
| `POST` | `/tasks` | `{ title, description?, status?, priority?, assigneeId? }` | `201` tâche créée | `400`, `404` si l'assigné n'existe pas |
| `PATCH` | `/tasks/:id` | champs partiels ; `assigneeId: null` désassigne | `200` tâche à jour | `400`, `404` |
| `DELETE` | `/tasks/:id` | — | `204` sans corps | `404` |
| `GET` | `/users` | — | `200` liste triée par nom | — |
| `GET` | `/health` | — | `200 { status: 'ok' }` | — |

Le changement de colonne passe par `PATCH /tasks/:id` avec `status` : c'est une modification
de tâche, donc pas de route `move` dédiée.

Exemple :

```bash
curl -X POST http://localhost:3001/tasks -H 'Content-Type: application/json' \
  -d '{"title":"Relire la doc","priority":"HIGH","assigneeId":"user-alice"}'
```

## Choix techniques et raisons

- **Monorepo npm workspaces** (`backend`, `frontend`, `shared`) : un seul `npm install`,
  aucun outil de monorepo à ajouter, et les types partagés sans publication de paquet.
- **`shared/` = types uniquement**, importés en `import type`, sans build : la dépendance est
  effacée à la compilation, et les DTO du backend `implements` ces types — une divergence entre
  le contrat de l'API et celui du front casse la compilation.
- **Modules Nest classiques** (`tasks`, `users`, `prisma`) plutôt que clean architecture : deux
  ressources et un CRUD ; des couches supplémentaires ajouteraient de l'indirection sans
  bénéfice mesurable. Le contrôleur traduit HTTP, le service porte la logique, Prisma est
  injecté via un module global.
- **SQLite via Prisma** : aucun serveur à installer, le projet démarre avec une migration, et le
  changement vers PostgreSQL ne touche que le provider. Les enums Prisma sont conservés (ils
  sont supportés sur SQLite depuis Prisma 6, stockés en `TEXT`).
- **ValidationPipe global** `whitelist` + `forbidNonWhitelisted` + `transform` : les 400 sont
  homogènes et lisibles, et un champ inconnu est refusé plutôt qu'ignoré silencieusement.
- **Filtre `assigneeId=none`** : un filtre par identifiant ne peut pas exprimer « personne ».
- **`PATCH` avec `null` = désassigner** : le service distingue `null` (désassigner) de `undefined`
  (champ absent), sinon les deux cas seraient confondus.
- **Store Zustand comme unique source de vérité** : tâches, utilisateurs, filtres et état de
  la modale y vivent ; les listes filtrées sont recalculées par des sélecteurs
  (`selectFilteredTasks`, `selectTasksByStatus`) au lieu d'être stockées en double. Le
  changement de statut (`moveTask`) est optimiste avec retour arrière si l'API échoue.
- **Un seul point HTTP** (`frontend/lib/api.ts`) : les composants ne font jamais de `fetch`,
  le store passe par ce client qui traduit les erreurs Nest en phrases affichables.
- **Types partagés importés en `import type`** des deux côtés, aucune copie : une évolution du
  contrat casse la compilation plutôt que de produire un bug silencieux.
- **Tailwind avec quelques tokens** (`status.*`, `priority.*`) : les couleurs portent un sens,
  et chaque badge de priorité garde un libellé texte pour l'accessibilité.
- **Swagger (`@nestjs/swagger`) en complément du README** : la documentation OpenAPI est
  générée depuis les contrôleurs et les DTO au lieu d'être recopiée, donc elle ne peut pas
  diverger du code ; routes, paramètres, enums et codes d'erreur y sont visibles et testables.
- **Tests** : 5 unitaires sur `TasksService` (Prisma mocké : `where` des filtres, valeurs par
  défaut, 404 sans écriture) et 5 e2e sur une base jetable, dont un parcours complet
  création → suppression. Aucun test ne touche `dev.db`.

## Usage d'outils d'IA

Ce projet a été développé **avec l'aide d'outils d'IA** (assistant de code en pair programming),
pour le scaffold, la documentation et l'écriture des tests. Les choix techniques listés
ci-dessus sont assumés et chaque ligne du code doit pouvoir être expliquée en entretien ; le
dépôt contient `agents/` et `AGENTS.md`, qui tracent le contexte, les décisions et le protocole
de travail utilisés.

## Temps passé

≈ **3 h 30**, documentation et vérifications comprises :

| Étape | Temps |
| --- | --- |
| Documentation de travail (`agents/`, `AGENTS.md`) et cadrage | ≈ 30 min |
| Socle NestJS + Prisma (schéma, migration, seed), CRUD, `GET /users`, CORS, validation | ≈ 1 h |
| Tests backend (5 unitaires, 5 e2e) et audit de conformité au sujet | ≈ 30 min |
| Interface : scaffold, types partagés, store Zustand, board, toolbar, modale | ≈ 1 h |
| Tests front, README, vérification du parcours dans le navigateur | ≈ 30 min |

## Ce que je ferais avec plus de temps

- Glisser-déposer entre colonnes (`@dnd-kit`), en gardant les flèches ← / → comme repli
  clavier et tactile plutôt qu'en les remplaçant.
- Documentation Swagger (`@nestjs/swagger`) générée depuis les DTO, pour supprimer la
  duplication entre `agents/api.md` et le code.
- Persistance des filtres dans l'URL, pour partager une vue filtrée.
- `docker-compose.yml` pour lancer API + base + front en une commande.
- Pagination et tri paramétrables côté API, utiles dès que le volume augmente.
- Intégration continue (typecheck, builds, tests des deux workspaces) et `prettier`/`eslint`
  en `pre-commit`.
- Tests de bout en bout du parcours navigateur (Playwright), aujourd'hui vérifié à la main.

## Documentation de travail

`agents/` documente le projet pour les agents IA : `context.md`, `architecture.md`, `db.md`,
`api.md`, `frontend.md`, `testing.md`, `commands.md`, `roadmap.md`, et la trace d'avancement
(`progress.md`, `last-work.md`). `AGENTS.md` fixe le protocole à suivre avant toute
modification.
