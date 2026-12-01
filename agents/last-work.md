# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Scaffolder le backend NestJS avec Prisma, la migration et le seed.

**Date :** 2026-12-01
**Consigne d'origine :** « Scaffolde le backend NestJS avec Prisma, la migration et le seed. »

## Ce qui a été fait

1. `backend/package.json` : NestJS 11, Prisma 6.19, `class-validator` /
   `class-transformer`, `@nestjs/config` ; scripts `build`, `start:dev`, `start:prod`,
   `prisma:migrate`, `db:seed`, `test`, `test:e2e`.
2. Configuration : `tsconfig.json` (strict), `tsconfig` restreint à `src/**/*.ts`,
   `nest-cli.json`, `.env.example` + `.env` (`DATABASE_URL`, `PORT`, `CORS_ORIGIN`).
3. Code applicatif minimal : `main.ts` (CORS + `ValidationPipe` global
   `whitelist`/`forbidNonWhitelisted`/`transform`, port 3001), `app.module.ts`,
   `prisma/prisma.service.ts` (connexion/déconnexion), `prisma/prisma.module.ts` (`@Global`),
   `health/health.controller.ts`.
4. `prisma/schema.prisma` conforme à `db.md` : `User`, `Task`, enums `TaskStatus` /
   `TaskPriority`, `onDelete: SetNull`, index sur `status` et `assigneeId`.
5. Migration `20261201155711_init` appliquée (SQLite, `prisma/dev.db`).
6. `prisma/seed.ts` : 4 utilisateurs, 8 tâches couvrant les 3 colonnes, les 3 priorités, une
   tâche sans description et une sans assigné, Alice ayant 2 tâches « En cours », David
   aucune. `upsert` + identifiants fixes → rejouable.

## Fichiers touchés

- `backend/` : `package.json`, `tsconfig.json`, `nest-cli.json`, `.env.example`, `.env`
  (ignoré), `src/**`, `prisma/schema.prisma`, `prisma/migrations/**`, `prisma/seed.ts`
- `package-lock.json` (install des dépendances du workspace)
- Doc : `agents/db.md`, `agents/commands.md`, `agents/api.md`, `agents/roadmap.md`,
  `agents/progress.md`, `agents/last-work.md`

## Décisions prises

- **Enums conservés sur SQLite** : `prisma validate` et la migration passent avec Prisma 6.19,
  la limite historique n'existe plus. Aucun passage en `String` n'a donc été nécessaire — la
  doc précise que la contrainte est portée par le client Prisma (stockage `TEXT`).
- **`PrismaModule` global** : évite de réimporter Prisma dans chaque module métier.
- **Seed idempotent par identifiants fixes** pour les tâches (`task-1`…), `email` unique pour
  les utilisateurs : c'est ce qui permet de rejouer `db seed` sans doublon.
- **`tsconfig.include` limité à `src`** : sans cela la sortie du build devenait
  `dist/src/main.js` et `npm run start:prod` était cassé — vérifié avant/après.

## Vérifications

- `npx prisma validate` : schéma valide (code 0).
- `npx prisma migrate dev --name init` : migration créée puis appliquée ; `dev.db` généré.
- `npx prisma db seed` : « Seed terminé : 4 utilisateurs, 8 tâches. », **relancé une seconde
  fois avec le même résultat** (idempotence).
- `npm run build` : code 0, `dist/main.js` présent.
- Démarrage réel `node dist/main.js` puis `curl /health` : `{"status":"ok"}`, HTTP 200 ; log
  Nest confirmant le mapping de `/health`.
- Lecture des données via Prisma Client : 8 tâches, statuts/priorités corrects, une tâche
  `assigneeId = null`, deux tâches sans description.
- Processus de test arrêté après vérification (port 3001 libre).

## Points ouverts

- `GET /tasks` avec ou sans `assignee` imbriqué : toujours à confirmer avant le service.
- Avertissement Prisma : la clé `prisma.seed` du `package.json` est dépréciée pour Prisma 7 ;
  documenté dans `commands.md`, à migrer vers `prisma.config.ts` le jour venu.
- Push vers `origin` toujours en attente d'authentification.
- Prochaine étape proposée, non entamée : CRUD `tasks` complet (A3 → A9) puis `GET /users`.
