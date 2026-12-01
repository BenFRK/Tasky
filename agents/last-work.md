# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Bonus **B4** — documenter l'API avec Swagger (`@nestjs/swagger`).

**Date :** 2026-12-01
**Consigne d'origine :** « on va maintenant graté les bonus par lequel tu veux commencé? »
puis « go » après présentation du plan (route `/docs`, docs toujours actives).

## Ce qui a été fait

1. **Dépendance** : `@nestjs/swagger@^11`. La version 12 exige Nest 12 (`ERESOLVE`), donc la
   majeure 11 est épinglée, exactement comme `@nestjs/mapped-types` avant elle. Vérifié
   CommonJS (`type` absent du `package.json`), donc compatible ts-jest.
2. **`src/swagger.ts`** : `DocumentBuilder` (titre, description, version 1.0, trois tags),
   `createDocument` avec `operationIdFactory` (noms d'opération stables : `findAll`, `create`…),
   montage sur `/docs` avec JSON sur `/docs-json`. Appelé par `main.ts` avant `listen`, qui
   journalise aussi l'URL.
3. **`src/openapi/schemas.ts`** : `TaskResponse`, `UserResponse`, `HealthResponse` — classes
   de documentation seule, qui `implements` les types de `@kanban/shared` ; dates en `string`
   ISO comme dans la vraie réponse.
4. **DTO** : `@ApiProperty` / `@ApiPropertyOptional` sur `CreateTaskDto` et
   `ListTasksQueryDto` (exemples, bornes, enums, `assigneeId: 'none'`). `UpdateTaskDto` utilise
   désormais le `PartialType` de `@nestjs/swagger` : sans lui, les champs du `PATCH`
   n'apparaîtraient pas dans Swagger. La dépendance directe `@nestjs/mapped-types` a été
   retirée (Swagger embarque la 2.1.1).
5. **Contrôleurs** : `@ApiTags`, `@ApiOperation`, `@ApiParam`, et un `@ApiResponse` par code
   réellement renvoyé (201, 204, 400, 404).
6. **Docs** : section Swagger dans `api.md`, décision n°20 (+ précision sur la n°18) dans
   `architecture.md`, commandes `curl /docs-json`, `B4` → `FAIT` dans `roadmap.md`, une ligne
   dans le README.

## Fichiers touchés

- `backend/src/swagger.ts` (nouveau), `backend/src/openapi/schemas.ts` (nouveau)
- `backend/src/main.ts`, `backend/src/tasks/tasks.controller.ts`,
  `backend/src/users/users.controller.ts`, `backend/src/health/health.controller.ts`
- `backend/src/tasks/dto/create-task.dto.ts`, `list-tasks-query.dto.ts`, `update-task.dto.ts`
- `backend/package.json`, `package-lock.json`
- `README.md`, `agents/api.md`, `agents/architecture.md`, `agents/commands.md`,
  `agents/roadmap.md`, `agents/progress.md`, `agents/last-work.md`

## Décisions prises

- **Majeure 11 épinglée** : la 12 n'est pas installable avec Nest 11. Même classe de piège
  que `@nestjs/mapped-types`, désormais documentée dans la décision n°18.
- **`PartialType` pris dans `@nestjs/swagger`** : une seule dépendance, validation inchangée,
  et les champs du `PATCH` restent documentés. Les 5 tests e2e de validation le confirment.
- **Schémas de réponse dans un fichier dédié** plutôt qu'en JSON inline dans les décorateurs :
  un seul endroit à corriger, et `implements` le type partagé interdit d'oublier un champ.
- **`/docs` et non `/api`**, **toujours actif** : pas de préfixe global (les URL des tests et du
  front restent identiques), et l'API n'expose rien de sensible.

## Vérifications

- `npx tsc --noEmit` dans `backend/` : code 0.
- `npm run build` : OK, `dist/swagger.js` et `dist/openapi/schemas.js` produits.
- Runtime (`node dist/main.js`) : `/health`, `/docs`, `/docs-json` → **200** ; journal
  affichant « Documentation sur http://localhost:3001/docs ».
- Contenu du schéma inspecté : 7 routes (`GET /health`, `GET|POST /tasks`,
  `GET|PATCH|DELETE /tasks/{id}`, `GET /users`), 3 tags, 7 composants (`TaskStatus`,
  `TaskPriority`, `TaskResponse`, `CreateTaskDto`, `UpdateTaskDto`, `UserResponse`,
  `HealthResponse`), codes corrects par route, `PATCH` exposant les 5 champs, enums `TODO|IN_PROGRESS|DONE` et `LOW|MEDIUM|HIGH`.
- Tests backend : **5/5 unitaires** verts ; **5/5 e2e** verts sur 4 exécutions consécutives.
- **Incident non reproduit** : le tout premier `test:e2e` après l'ajout a rendu 5/5 échecs
  (échec du `beforeAll`, dont la sortie est avalée par `stdio: 'ignore'` dans
  `execSync('prisma db push --force-reset')`). Repassé vert 4 fois, dont la séquence exacte
  unitaires + e2e. Cause non identifiée ; à surveiller, et à instrumenter si cela réapparaît.

## Points ouverts

- Bonus restants : B2 (filtres persistés), B1 (glisser-déposer), B3 (docker-compose).
- L'échec e2e isolé ci-dessus n'est pas expliqué ; le `stdio: 'ignore'` du `beforeAll` prive de
  diagnostic en cas de récidive.
- `npm audit --omit=dev` signale des vulnérabilités **préexistantes** (Prisma, postcss), sans
  lien avec Swagger, non corrigées car hors périmètre.
