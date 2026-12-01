# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Créer le workspace npm racine et le package `shared/` avec ses types.

**Date :** 2026-12-01
**Consigne d'origine :** « Crée le workspace npm racine et le package shared/ avec ses types. »

## Ce qui a été fait

1. `package.json` racine : `private`, `engines.node >= 20`, `workspaces: ["backend",
   "frontend", "shared"]`, et deux scripts de confort `dev:api` / `dev:web` qui délèguent aux
   workspaces.
2. `shared/package.json` : `name: "@kanban/shared"`, `private`, `types` + `exports`
   pointant sur `index.ts` — **aucun build**.
3. `shared/index.ts` : `TaskStatus`, `TaskPriority` (unions miroirs des enums Prisma), `User`,
   `Task`, `CreateTaskInput`, `UpdateTaskInput` (`Partial<CreateTaskInput>`), `TaskFilters`.
   Aucun code exécutable, uniquement des `type` / `interface`.
4. `npm install` à la racine : lockfile créé, `node_modules/@kanban/shared` lié vers `shared/`.

## Fichiers touchés

- `package.json`, `package-lock.json`, `shared/package.json`, `shared/index.ts` (créés)
- `agents/commands.md`, `agents/api.md`, `agents/architecture.md`, `agents/progress.md`,
  `agents/roadmap.md`, `agents/last-work.md` (doc)

## Décisions prises

Elles découlent des documents déjà validés ; aucune n'ouvre de nouveau choix :

- Trois workspaces déclarés alors que `backend/` et `frontend/` n'existent pas encore : npm
  l'accepte (vérifié), et cela évite de retoucher le fichier à chaque scaffold.
- `assignee` **non imbriqué** dans `Task` : le front résout l'utilisateur via les `users` déjà
  en store. Consigné en `PROPOSÉ` dans `api.md`, **à confirmer au moment d'écrire le service**.
- Pas de `tsconfig.json` dans `shared/` : le package est consommé via le `tsconfig` de chaque
  application, un fichier de plus n'apporterait rien.

## Vérifications

- `npm install` : code 0, `node_modules/@kanban/shared -> ../../shared`.
- `tsc --noEmit --strict` sur un fichier temporaire qui importe `@kanban/shared` : code 0, donc
  la résolution du package et des types fonctionne sans configuration de transpilation.
- Test négatif : `status: 'ARCHIVED'` dans un `CreateTaskInput` → `error TS2322`, le contrôle
  attrape bien les divergences d'enum.
- Fichier temporaire supprimé, `git status` propre côté code.

## Points ouverts

- Forme exacte de la réponse de `GET /tasks` (avec ou sans `assignee`) à confirmer avec le
  donneur d'ordre lors du service.
- Push vers `origin` toujours en attente d'authentification.
- Prochaine étape proposée, non entamée : scaffold backend NestJS + Prisma (A1, A2).
