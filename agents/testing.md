# Stratégie de tests

> Statut : `FAIT` — backend 5 unitaires + 5 e2e, front 8 tests ; tous verts.
> **Tout test ajouté ou supprimé met ce fichier à jour.**

## Exigences du PDF — non négociables

| Niveau | Minimum exigé | Framework |
| --- | --- | --- |
| Backend unitaires | **≥ 3** tests sur la logique métier | Jest |
| Backend e2e | **≥ 1** test | Jest + Supertest |
| Front | **≥ 2** tests : un store, un composant | Jest ou Vitest + Testing Library |

Les minimums sont un plancher. On ne vise pas un taux de couverture : on couvre la logique
qui peut casser (filtres, optimisme, validation).

## Backend — tests unitaires (`tasks.service.spec.ts`)

| # | Cas |
| --- | --- |
| 1 | `create` transmet le DTO au repository et applique les valeurs par défaut (statut `TODO`, priorité `MEDIUM`) |
| 2 | `findAll` construit le bon `where` : filtre statut + assigné + recherche `contains` combinés |
| 3 | `update` lève `NotFoundException` quand la tâche n'existe pas |
| 4 | `remove` lève `NotFoundException` et ne supprime rien quand la tâche n'existe pas |
| 5 | `findAll` traduit `assigneeId=none` en `assigneeId: null` |

`FAIT` — `backend/src/tasks/tasks.service.spec.ts`, 5 tests verts via `npm test`.
Prisma est mocké (client injecté) : les tests unitaires ne touchent pas la base. Le mock de
`create` ignore les champs `undefined` pour imiter les valeurs par défaut du schéma.

## Backend — test e2e (`test/tasks.e2e-spec.ts`)

Base SQLite de test dédiée, remise à zéro avant la suite. Parcours :

1. `GET /tasks` → `200`.
2. `POST /tasks` titre valide → `201`, corps conforme.
3. `POST /tasks` titre vide → `400` avec message lisible.
4. `PATCH /tasks/:id` inexistant → `404`.
5. `DELETE /tasks/:id` → `204`, puis `GET` → `404`.

`FAIT` — 5 tests verts via `npm run test:e2e`. Mise en œuvre :

- `DATABASE_URL` pointé sur `prisma/test.db` **avant** l'initialisation de l'application ;
  `npx prisma db push --force-reset --skip-generate` recrée le schéma à vide dans
  `beforeAll`, et le fichier est supprimé dans `afterAll`.
- `ValidationPipe` global réappliqué dans le test **comme dans `main.ts`** : sans cela la
  configuration testée ne serait pas celle de l'application.
- `isolation` non utilisée : les tests partagent le module et s'enchaînent dans l'ordre du
  parcours (la création du test 5 est locale au test).

## Frontend

| Fichier | Type | Contenu |
| --- | --- | --- |
| `taskStore.test.ts` | store Zustand | `fetchTasks` remplit tâches + utilisateurs et pose `error` en échec ; `moveTask` met à jour immédiatement puis **rollback** ; version renvoyée par l'API en succès ; `selectFilteredTasks` combine recherche + statut + assignation |
| `TaskCard.test.tsx` | composant | Rend titre, priorité et assigné ; flèche ← désactivée en première colonne ; clic sur → déplace via le store |

`FAIT` — `frontend/__tests__/`, **8 tests verts** via `npm test --workspace frontend`.
`lib/api.ts` est mocké (`jest.mock('@/lib/api')`) : aucun appel réseau réel. Configuration :
`jest.config.mjs` (transform SWC de `next/jest`, environnement jsdom, alias `@/*`),
`jest.setup.ts` (`@testing-library/jest-dom`).

## Ce qu'on ne teste pas

- Les styles et le responsive : vérifiés visuellement dans le navigateur, desktop et 375 px
  (chargement, déplacement, modale, filtres), pas couverts par un test automatisé.
- Les composants de présentation triviaux (`Badge`, `Avatar`).
- Les composants UI de librairie éventuels.

## Commandes

```bash
cd backend  && npm run test && npm run test:e2e
cd frontend && npm test
```

À lancer avant chaque commit touchant la logique testée. Un test rouge n'est jamais
contourné par un `skip` : on corrige la cause.
