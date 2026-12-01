# API REST — NestJS

> Statut : `FAIT` — CRUD des tâches, `GET /users`, `GET /health` et documentation OpenAPI.
> Base URL : `http://localhost:3001`.
> **Toute nouvelle route ou modification de contrat met ce fichier à jour dans le même commit.**

## Routes

### Tâches

| Méthode | URL | Corps | Succès | Erreurs |
| --- | --- | --- | --- | --- |
| `GET` | `/tasks` | — | `200` liste de tâches | — |
| `GET` | `/tasks/:id` | — | `200` tâche | `404` |
| `POST` | `/tasks` | `CreateTaskDto` | `201` tâche créée | `400`, `404` si `assigneeId` inconnu |
| `PATCH` | `/tasks/:id` | `UpdateTaskDto` | `200` tâche modifiée | `400`, `404` |
| `DELETE` | `/tasks/:id` | — | `204` sans corps | `404` |

`FAIT` — `src/tasks/` (module, contrôleur mince, service métier, `dto/`). Ordre de
`GET /tasks` : **`createdAt` décroissant**, une tâche créée arrive donc en tête de colonne.

### Utilisateurs

| Méthode | URL | Succès | Notes |
| --- | --- | --- | --- |
| `GET` | `/users` | `200` liste | `FAIT` — `src/users/`, lecture seule, triée par `name` croissant pour un sélecteur stable. Vérifié : 4 utilisateurs, `POST /users` → 404. |

Pas de `POST`/`PATCH`/`DELETE` sur `/users` : le PDF exclut la gestion des utilisateurs.

**Forme de `Task` en réponse** — `PROPOSÉ`, à confirmer à l'implémentation du service : la
tâche est renvoyée **sans `assignee` imbriqué**, à l'image de la table. Le front connaît déjà
tous les utilisateurs (chargés une fois par `fetchTasks`), il résout l'initial et le nom à
partir de `assigneeId`. Cela évite de sérialiser deux fois la même personne dans la liste.

### Santé

`GET /health` → `200 { status: 'ok' }` — utile pour vérifier le démarrage en développement.
`FAIT` : implémenté dans `src/health/health.controller.ts`, vérifié au démarrage de l'API.

## Query params de `GET /tasks`

| Param | Type | Effet |
| --- | --- | --- |
| `status` | `TODO \| IN_PROGRESS \| DONE` | Filtre par colonne |
| `assigneeId` | `string` (`"none"` pour les non assignées) | Filtre par personne |
| `search` | `string` | Recherche insensible à la casse sur le titre |

Combinables. `FAIT` — `src/tasks/dto/list-tasks-query.dto.ts` (`@IsOptional()` + `@IsEnum`) ;
une valeur invalide renvoie `400` avec un message explicite, vérifié sur
`?status=ARCHIVED`.

**Décision** — `assigneeId=none` plutôt qu'un booléen `unassigned` : un seul paramètre, une
seule règle de validation, et le front peut transmettre directement la valeur du filtre.

## DTO — `FAIT`

`CreateTaskDto`

| Champ | Règles |
| --- | --- |
| `title` | `@IsString` `@Length(1, 120)` `@Transform(trim)` |
| `description` | `@IsOptional` `@IsString` `@MaxLength(2000)` |
| `status` | `@IsOptional` `@IsEnum(TaskStatus)` |
| `priority` | `@IsOptional` `@IsEnum(TaskPriority)` |
| `assigneeId` | `@IsOptional` `@IsString` — `null` accepté pour désassigner |

`UpdateTaskDto` : `PartialType(CreateTaskDto)` — via `@nestjs/swagger` (et non
`@nestjs/mapped-types`) pour que les champs restent documentés dans Swagger ; la validation
est identique.

`assigneeId: null` dans un `PATCH` **désassigne** la tâche : le service traduit `null` en
`disconnect` et `undefined` en champ absent, la distinction est donc réelle et non ambiguë.

Les DTO Nest **implémentent** les types partagés de `@kanban/shared`
(`CreateTaskInput`, `UpdateTaskInput`) : `class CreateTaskDto implements CreateTaskInput`.
Le compilateur signale alors toute divergence entre le contrat de l'API et celui du front.

Un DTO dédié `MoveTaskDto { status }` n'est **pas** retenu : `PATCH /tasks/:id` avec `status`
suffit, et le front appelle déjà `updateTask`. Moins de routes, moins de doublons.

## Format des erreurs

`ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`) → Nest renvoie :

```json
{ "statusCode": 400, "message": ["title must be longer than or equal to 1 characters"], "error": "Bad Request" }
```

`404` : `{ "statusCode": 404, "message": "Task with id \"xxx\" not found", "error": "Not Found" }`.

Les messages restent en anglais (convention Nest) ; le front les affiche tels quels dans son
état d'erreur. Pas de filtre d'exception custom : le format par défaut de Nest est déjà lisible.

`FAIT` et vérifié : `400` sur titre vide, statut inconnu, champ non déclaré
(`property couleur should not exist`), description > 2000 ; `404` sur tâche ou assigné
inconnus ; `204` sans corps sur `DELETE`.

## Documentation OpenAPI (Swagger)

- Interface : **`GET /docs`**, schéma JSON : **`GET /docs-json`** (OpenAPI 3.0).
- Montée dans `src/swagger.ts`, appelée par `main.ts` juste avant `listen`.
- Trois tags : `tasks`, `users`, `health`. Chaque route porte son résumé, ses codes réels
  (`200`, `201`, `204`, `400`, `404`) et, pour `GET /tasks`, ses trois query params.
- Le corps de `PATCH` affiche bien les cinq champs : `PartialType` provient de
  `@nestjs/swagger`, qui reporte les métadonnées du `CreateTaskDto`.
- Les réponses sont typées par `src/openapi/schemas.ts` (`TaskResponse`, `UserResponse`,
  `HealthResponse`) : classes **de documentation uniquement**, qui `implements` les types de
  `@kanban/shared` pour qu'un champ oublié casse la compilation. Les dates y sont des chaînes
  ISO, comme dans la réponse HTTP réelle.
- Les enums `TaskStatus` / `TaskPriority` sont exposés comme composants réutilisables
  (`enumName`), donc les valeurs autorisées sont visibles dans l'interface.
- Toujours active, y compris en production : l'API n'expose ni donnée sensible ni écriture
  que le board n'utilise pas déjà.

## CORS

Activé dans `main.ts` pour l'origine du frontend (`http://localhost:3000`), via
`CORS_ORIGIN` en variable d'environnement.

## Règles métier portées par le service

- Vérifier l'existence de la tâche avant `PATCH`/`DELETE` → `404`.
- Vérifier l'existence de l'assigné lors d'une création/modification → `404` explicite.
- `updatedAt` géré par Prisma.
- Un `PATCH` vide est accepté et ne change rien (pas de `400` artificiel).
