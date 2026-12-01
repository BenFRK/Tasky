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
  package.json    # { "name": "@kanban/shared", "types": "index.ts", "private": true }
  index.ts        # Task, User, TaskStatus, TaskPriority, DTO types
```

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

## Décisions ouvertes — `À DÉCIDER`

- Librairie de formulaires (react-hook-form) ou état de formulaire manuel (`useState` local
dans `TaskForm`).
- Rendu du premier chargement : `useEffect` côté client, ou Server Component (bonus B6).
