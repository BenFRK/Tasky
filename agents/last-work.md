# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Ajouter la route `GET /users` en lecture seule.

**Date :** 2026-12-01
**Consigne d'origine :** « Ajoute la route GET /users en lecture seule. »

## Ce qui a été fait

1. `src/users/users.service.ts` — `findAll()` via Prisma, trié par `name` croissant.
2. `src/users/users.controller.ts` — une seule route, aucun autre verbe HTTP exposé.
3. `src/users/users.module.ts` — module enregistré dans `app.module.ts`.
4. `agents/api.md` : section Utilisateurs passée à `FAIT`, tri documenté.

## Fichiers touchés

- `backend/src/users/**` (créés), `backend/src/app.module.ts`
- Doc : `agents/api.md`, `agents/roadmap.md`, `agents/progress.md`, `agents/last-work.md`

## Décisions prises

- **Tri par `name` croissant** : aucune exigence du PDF, mais un sélecteur d'assigné dont
  l'ordre change à chaque chargement serait déroutant. Documenté dans `api.md`.
- **Module séparé** plutôt qu'une route dans `tasks` : deux ressources, deux modules ; le
  service `tasks` continue de valider l'assigné directement via Prisma, sans import croisé.
- Aucune route d'écriture (`POST`/`PATCH`/`DELETE`) : le PDF exclut la gestion des
  utilisateurs, et l'API le reflète (un `POST /users` renvoie `404`).

## Vérifications

- `npm run build` : code 0.
- API démarrée (`node dist/main.js`), `GET /users` → `200` avec les 4 utilisateurs du seed
  dans l'ordre Alice, Bruno, Chloé, David.
- Log Nest confirmant `Mapped {/users, GET}`.
- `POST /users` → `404 Cannot POST /users` : aucune écriture n'est exposée.
- Processus arrêté après vérification, plus aucun processus API actif.

## Points ouverts

- Tests backend non écrits (A11, A12).
- `GET /tasks` sans `assignee` imbriqué : toujours à confirmer par le donneur d'ordre.
- Push vers `origin` toujours en attente d'authentification.
- Prochaine étape proposée, non entamée : les tests backend.
