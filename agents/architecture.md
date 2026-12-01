# Architecture et choix techniques

Chaque décision est notée avec sa **raison** : ces lignes alimentent directement le README
du rendu, qui doit expliquer les choix techniques en quelques lignes.

## Structure du dépôt — `DÉCIDÉ`

Trois packages à la racine, reliés par **npm workspaces** (option « deux dossiers » du PDF,
etendue d'un package partagé) :

```
backend/    # API NestJS
frontend/   # Interface Next.js
shared/     # Package local de types partagés
agents/     # Cette documentation
```

Le `package.json` racine déclare `workspaces: ["backend", "frontend", "shared"]` ; chaque
application dépend de `"@kanban/shared": "*"`.

**Raison** : le contrat de types entre l'API et l'interface est exigé par le PDF (« types
partagés ou alignés »). Un package local supprime la duplication manuelle et le risque de
désynchronisation. npm workspaces suffit : pas d'outil de build de monorepo à ajouter.

## Package `shared/` — `DÉCIDÉ`

**Types uniquement**, sans étape de build :

```
shared/
  package.json    # name, private, types: index.ts, exports types-only
  index.ts        # Task, User, TaskStatus, TaskPriority, CreateTaskInput, UpdateTaskInput, TaskFilters
```

Vérifié : `npm install` à la racine lie `node_modules/@kanban/shared` vers `shared/`, et un
consommateur qui écrit `import type { Task } from '@kanban/shared'` compile en `--strict`
sans `tsconfig` intermédiaire ni `transpilePackages`.

**Règles :**

1. Aucun code exécutable dans `shared/` : uniquement des `type` et des `interface`.
2. Les imports côté applications utilisent **`import type`** — la dépendance est alors
effacée à la compilation, ce qui évite toute configuration de transpilation
(`transpilePackages` n'est pas nécessaire).
3. Les constantes d'exécution restent locales : libellés français en front
   (`lib/constants.ts`), enums Prisma (`TaskStatus`, `TaskPriority`) en base.
4. Toute évolution d'un type partagé met à jour `db.md`, `api.md` **et** `frontend.md`.

**Raison** : un package de types pur ne demande ni build, ni bundler, ni versionnage — juste
l'alignement TS. C'est ce qui apporte le plus pour le moins de code.

## Backend — architecture NestJS — `PROPOSÉ`

**Modules Nest classiques** :

- `prisma/` — service Prisma (client, `onModuleInit`).
- `tasks/` — `module`, `controller`, `service`, `dto/`.
- `users/` — `module`, `controller`, `service` (lecture seule).

**Raison** : le périmètre est petit (deux ressources, un CRUD). Une clean architecture ou une
architecture hexagonale ajouterait des couches (entités de domaine, ports, adaptateurs) sans
bénéfice mesurable ici, et nuirait à la lisibilité. Les modules Nest donnent déjà la séparation
des responsabilités et la testabilité demandées.

**Contrat** : le contrôleur ne contient aucune logique métier, le service ne connaît pas HTTP,
Prisma n'est utilisé que dans les services.

## Base de données — `PROPOSÉ`

**SQLite via Prisma**, avec la possibilité de basculer vers PostgreSQL en changeant le
`provider` et l'`DATABASE_URL`.

**Raison** : aucun serveur à installer, le projet se lance avec `npx prisma migrate dev` et un
simple fichier. Le PDF autorise SQLite ou PostgreSQL ; le code reste portable.

Détail du schéma : `db.md`.

## Validation — `PROPOSÉ`

`class-validator` + `class-transformer` via un `ValidationPipe` **global** configuré dans
`main.ts` :

- `whitelist: true` (supprime les champs non déclarés)
- `forbidNonWhitelisted: true` (renvoie 400 plutôt que d'ignorer silencieusement)
- `transform: true` (conversion des query params en types attendus)

**Raison** : exigé par le PDF ; garantit des erreurs 400 lisibles et homogènes sur toute l'API.

## Frontend — `DÉCIDÉ`

Next.js **App Router**, page unique, composants client pour l'interactivité, Zustand pour
l'état client. Détail : `frontend.md` et `state.md`.

## Formulaires — `DÉCIDÉ`

**État de formulaire manuel** (`useState` local dans `TaskForm`) + une fonction pure de
validation dans `lib/validate.ts`. Pas de `react-hook-form`.

**Raison** : le formulaire compte quatre champs (titre, priorité, description, assigné).
`react-hook-form` apporte surtout du confort au-delà d'une dizaine de champs ; ici il ajoute
une dépendance à justifier dans le README sans bénéfice mesurable. La validation en fonction
pure reste testable sans DOM et les messages d'erreur français sont maîtrisés à la main.

## Premier chargement des données — `DÉCIDÉ`

**`useEffect` dans `page.tsx`** (composant client) qui appelle `fetchTasks()` du store, avec
`isLoading` / `error` / liste vide gérés par le store. Le Server Component (bonus B6) est
**écarté**.

**Raison** : le PDF impose Zustand comme porteur de l'état. Un Server Component devrait
réinjecter les tâches dans le store — soit par un `set` dans un effet (double rendu et
hydratation fragile), soit par props initiales, ce qui ferait vivre les tâches à deux endroits
et contredirait l'exigence « tâches filtrées dérivées, pas de double stockage » (F12). B6 étant
un bonus, il ne justifie pas ce compromis.

## Style — `DÉCIDÉ`

**Tailwind CSS**, simple et efficace : utilitaires directement dans le JSX, aucun fichier CSS
par composant à maintenir.

**Règles :**

- Config par défaut de Tailwind, avec seulement les **tokens de design** utiles (couleurs de
  priorité, couleurs de statut) ajoutés dans `tailwind.config.ts`.
- Classes utilitaires en ligne ; les variantes répétées trop souvent deviennent une classe
  dans `globals.css` via `@apply`, ou un composant (`Badge`, `Button`).
- Un `cn()` minimal (concaténation conditionnelle) pour les classes dynamiques — voir
  `frontend.md`.
- Pas de librairie de composants UI : le projet est trop petit pour en justifier le poids.

**Raison** : le PDF laisse le style libre ; Tailwind donne un rendu propre et responsive en
très peu de code, ce qui sert directement la contrainte « le plus vite sera le mieux » sans
sacrifier la lisibilité des composants.

## Ce qui a été écarté — `PROPOSÉ`

| Écarté | Raison |
| --- | --- |
| TanStack Query / SWR | Le PDF impose Zustand comme porteur de l'état ; doubler la couche de cache rendrait la logique optimiste plus difficile à expliquer. |
| Outil de build de monorepo (Turborepo, Nx) | npm workspaces natifs suffisent pour trois packages ; aucun cache de build à orchestrer. |
| Librairie de composants UI (shadcn, MUI) | Tailwind + quelques composants maison couvrent l'écran unique demandé. |
| Drag & drop `@dnd-kit` | Bonus. Les boutons ← / → couvrent l'exigence obligatoire avec beaucoup moins de code. |
| Authentification | Explicitement hors périmètre. |
| Tests de composants exhaustifs | Le PDF demande ≥ 2 tests front ; la couverture ciblée suffit. |
| `react-hook-form` | Quatre champs seulement : `useState` + validation pure suffisent, sans dépendance à expliquer. |
| Server Component pour le premier chargement (B6) | Le store doit rester l'unique source de vérité ; hydrater depuis le serveur dupliquerait les tâches (F12). C'est un bonus. |

## Registre des décisions

Toutes les décisions arrêtées à ce jour, avec leur raison en une ligne. Les sections ci-dessus
détaillent celles qui le méritent.

| # | Décision | Raison |
| --- | --- | --- |
| 1 | Monorepo **npm workspaces** (`backend`, `frontend`, `shared`) | Le PDF exige des types partagés ou alignés ; un seul `npm install` à la racine et aucun outil de build de monorepo à ajouter. |
| 2 | `shared/` = **types uniquement**, importés en `import type`, sans build | La dépendance est effacée à la compilation : ni bundler, ni `transpilePackages`, ni versionnage. |
| 3 | Constantes d'exécution (libellés FR, couleurs) **hors de `shared/`** | `shared/` doit rester sans code exécutable ; ce sont des choix de présentation dont le backend n'a pas besoin. |
| 4 | **Tailwind CSS**, tokens de design limités, pas de librairie UI | Rend un écran propre et responsive en peu de code, sans JS de composants à charger. |
| 5 | **Next.js App Router**, page unique, composants client | Un seul écran interactif : ni routage complexe, ni rendu serveur à orchestrer. |
| 6 | **Zustand** comme unique source de vérité de l'état client | Imposé par le PDF ; évite la double source (état local + store) et rend `moveTask` optimiste simple à raisonner. |
| 7 | **SQLite via Prisma** | Aucun serveur à installer, le projet démarre avec une migration ; le code reste portable vers PostgreSQL en changeant le provider. |
| 8 | **Modules Nest classiques** (`tasks`, `users`, `prisma`) | Deux ressources et un CRUD : une architecture en couches ajouterait de l'indirection sans bénéfice mesurable. |
| 9 | **ValidationPipe global** `whitelist` + `forbidNonWhitelisted` + `transform` | Exigé par le PDF ; garantit des 400 lisibles et homogènes, et refuse les champs inconnus. |
| 10 | Changement de statut par **boutons ← / →** plutôt que glisser-déposer | Couvre l'exigence avec beaucoup moins de code et reste utilisable au clavier comme sur mobile. |
| 11 | **`PATCH /tasks/:id`** avec `status`, pas de route `move` dédiée | Le changement de colonne est une modification de tâche : une route en moins, un contrat en moins. |
| 12 | Filtre **`assigneeId=none`** pour les tâches non assignées | Un filtre par identifiant ne peut pas exprimer « personne » ; ce cas est traité explicitement côté service. |
| 13 | **Formulaire manuel** (`useState` + `lib/validate.ts`), pas de `react-hook-form` | Quatre champs : la librairie ajoute une dépendance sans bénéfice mesurable, la validation pure reste testable. |
| 14 | **Premier chargement par `useEffect` client**, Server Component (B6) écarté | Le store doit rester l'unique source de vérité ; le Server Component dupliquerait les tâches (F12). |
| 15 | **Documentation IA dans `agents/`**, `AGENTS.md` comme protocole | La doc doit survivre à l'agent qui l'a écrite : un point d'entrée court et des fichiers par domaine sont plus fiables qu'un seul gros fichier. |
| 16 | **Commits en français**, `type(scope): message`, aucune attribution IA | Rendu francophone et historique lisible ; l'usage d'IA est déclaré une seule fois dans le README (R6). |
| 17 | `GET /tasks` trié par **`createdAt` décroissant** | Aucune exigence du PDF : une tâche créée doit apparaître en tête de sa colonne, sinon elle est invisible si la colonne déborde. |
| 18 | `@nestjs/mapped-types` **épinglé en 2.1.x**, pas en 12 | La 12 est ESM-only : Jest/ts-jest en CommonJS ne peut pas la charger. La 2.1.1 est CJS et déclare Nest 11 compatible. Depuis l'ajout de Swagger, `PartialType` vient de `@nestjs/swagger`, qui embarque la 2.1.1 : la dépendance directe a été retirée, le piège vaut pour tout futur usage direct. |
| 19 | Tests e2e sur une base **dédiée** `prisma/test.db`, recréée par `db push --force-reset` | Le parcours e2e écrit et supprime : il ne doit jamais modifier `dev.db`, et chaque exécution part d'un état vide déterministe. |
| 20 | Documentation **OpenAPI par décorateurs** (`@nestjs/swagger` 11), UI sur `/docs`, JSON sur `/docs-json` | Générée depuis les contrôleurs et les DTO, elle ne peut pas dériver du code contrairement à une doc recopiée ; `/docs` évite un préfixe `/api` qui laisserait croire à une version d'API. Aucun préfixe global, donc les URL du front et des tests ne changent pas. |

## Décisions ouvertes

Aucune. Toute nouvelle question non tranchée se note `À DÉCIDER` ici, avec ses options, avant
d'être implémentée.
