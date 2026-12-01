# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Écrire le CRUD `tasks` complet avec les DTO et les filtres.

**Date :** 2026-12-01
**Consigne d'origine :** « Écris le CRUD tasks complet avec les DTO et les filtres. »

## Ce qui a été fait

1. `src/tasks/dto/create-task.dto.ts` — `implements CreateTaskInput` : titre trimé
   (`@Transform`) 1–120, description optionnelle ≤ 2000, `status` / `priority` validés par
   `@IsEnum`, `assigneeId` optionnel (`null` accepté pour désassigner).
2. `src/tasks/dto/update-task.dto.ts` — `PartialType(CreateTaskDto)` via
   `@nestjs/mapped-types` (dépendance ajoutée), `implements UpdateTaskInput`.
3. `src/tasks/dto/list-tasks-query.dto.ts` — `implements TaskFilters` : `search`, `status`,
   `assigneeId` tous optionnels.
4. `src/tasks/tasks.service.ts` — logique métier : `findAll` (filtres + tri `createdAt`
   décroissant), `findOne` (404 explicite), `create`, `update`, `remove`, plus
   `assertAssigneeExists` (404 si l'assigné n'existe pas) et `buildWhere` (dont
   `assigneeId=none` → `null`).
5. `src/tasks/tasks.controller.ts` — cinq routes, aucune logique ; `DELETE` en `@HttpCode(204)`.
6. `src/tasks/tasks.module.ts` + enregistrement dans `app.module.ts`.

## Fichiers touchés

- `backend/src/tasks/**` (créés), `backend/src/app.module.ts`, `backend/package.json`
  (ajout de `@nestjs/mapped-types`), `package-lock.json`
- Doc : `agents/api.md`, `agents/roadmap.md`, `agents/progress.md`, `agents/last-work.md`

## Décisions prises

- **`PartialType` de `@nestjs/mapped-types`** plutôt qu'un DTO de mise à jour recopié à la
  main : une seule source de règles, et le type reste dérivé de `CreateTaskInput`.
- **Tri `createdAt` décroissant** sur `GET /tasks` : aucune exigence du PDF, choix de
  présentation (la tâche créée apparaît en tête de colonne), désormais documenté dans
  `api.md`.
- **`assigneeId: null` → `disconnect`** dans le service : sans cette distinction, `null` et
  champ absent seraient confondus et il serait impossible de désassigner.
- L'existence de l'assigné est vérifiée **dans `TasksService`** via Prisma, sans module
  `users` : `GET /users` reste la seule route à écrire, sans dépendance circulaire.

## Vérifications

Exercées en `curl` contre l'API réellement démarrée (`node dist/main.js`) :

- `GET /tasks` → 200, 8 tâches ; `?status=TODO` → 3 ; `?assigneeId=none` → 1 ;
  `?assigneeId=user-alice` → 2 ; `?search=Zustand` → 1 ; `?status=DONE&assigneeId=user-chloe`
  → 1 (filtres combinables).
- `GET /tasks/task-1` → 200 ; `GET /tasks/inconnu` → 404.
- `GET /tasks?status=ARCHIVED` → 400 `status must be TODO, IN_PROGRESS or DONE`.
- `POST` valide → 201, titre trimé, `status` par défaut `TODO` ; titre vide → 400 ; statut
  inconnu → 400 ; champ non déclaré → 400 (`property couleur should not exist`) ;
  description de 2001 caractères → 400 ; assigné inconnu → 404.
- `PATCH {status}` → 200 ; `PATCH {assigneeId: null}` → 200 avec `assigneeId: null` ;
  `PATCH {}` → 200 inchangé ; id inconnu → 404 ; assigné inconnu → 404.
- `DELETE` → 204 sans corps ; second `DELETE` → 404 ; `GET` après suppression → 404.
- Base remise à l'état du seed (8 tâches) après les essais, processus API arrêté et port
  3001 libéré.

## Points ouverts

- `GET /users` non écrit (A6) ; tests unitaires et e2e non écrits (A11, A12).
- `GET /tasks` renvoie la tâche **sans `assignee` imbriqué**, comme `PROPOSÉ` dans `api.md` :
  toujours à confirmer par le donneur d'ordre.
- Push vers `origin` toujours en attente d'authentification.
- Prochaine étape proposée, non entamée : `GET /users` puis les tests backend.
