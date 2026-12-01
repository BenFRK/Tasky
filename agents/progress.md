# Avancement global du projet

> Vue d'ensemble, volontairement courte. Pour le détail du dernier pas, voir
> `last-work.md`. Pour la checklist des exigences du PDF, voir `roadmap.md`.
> À mettre à jour à la fin de chaque tâche (règle n°7 de `AGENTS.md`).

**Dernière mise à jour :** 2026-12-01

## Où en est le projet

Le socle obligatoire du PDF est **complet, validé et rendu** : API NestJS testée, interface
Next.js + Zustand testée, parcours de bout en bout vérifié par le donneur d'ordre dans le
navigateur (mobile compris), et dépôt public poussé sur GitHub. Les bonus n'ont pas été
entamés.

| Étape | État |
| --- | --- |
| Documentation IA (`agents/` + `AGENTS.md`) | `FAIT` |
| Dépôt Git local + `.gitignore` | `FAIT` |
| Remote Git et collaborateur (R8) | `FAIT` — `origin` en SSH, `main` poussée sur `github.com/BenFRK/Tasky` |
| Workspace npm racine + package `shared/` | `FAIT` |
| Backend NestJS + Prisma (A1 → A12) | `FAIT` — CRUD, users, validation, 5 unitaires et 5 e2e verts |
| Frontend Next.js + Zustand (F1 → F16) | `FAIT` — dont responsive validé dans le navigateur |
| README de rendu + Git (R1 → R8) | `FAIT` |
| Bonus (B1 → B6) | `EN COURS` — B4 (Swagger) fait ; B1, B2, B3 restent possibles, B5 et B6 écartés |

Le détail des cases A/F/R est dans `roadmap.md` ; ce fichier n'en recopie pas les lignes.

## Ce qui est acquis

- Stack et structure décidées : npm workspaces `backend/`, `frontend/`, `shared/`.
- Style : Tailwind CSS, tokens limités, pas de librairie UI.
- Types partagés : `@kanban/shared`, types uniquement, importés en `import type`.
- Changement de statut par boutons ← / → ; `PATCH /tasks/:id` avec `status`.
- Règles de collaboration : pas de décision autonome, description puis confirmation.
- Convention de commits arrêtée : messages en français, `type(scope): message`, corps si le
  pourquoi n'est pas évident, pas d'attribution IA dans les commits (règle n°10).
- Historique Git démarré : premier commit sur `main` contenant le `.gitignore` et toute la
  documentation, avant la première ligne de code.
- Formulaire : **manuel** (`useState` + `lib/validate.ts`), sans `react-hook-form`.
- Premier chargement : **`useEffect` client** dans `page.tsx` ; Server Component (B6) écarté.
- Les 16 décisions et leurs raisons sont regroupées dans le registre de `architecture.md`.
- Monorepo installable : `package.json` racine à trois workspaces, `shared/` lié sous
  `node_modules/@kanban/shared`, ses types compilent en `--strict` depuis un consommateur.
- Backend qui démarre : NestJS 11, `PrismaModule` global, `ValidationPipe` global, CORS,
  `GET /health` à 200. Base SQLite migrée (`init`) et seedée (4 utilisateurs, 8 tâches),
  seed rejouable sans doublon.
- CRUD `tasks` complet et exercé au curl : 201 / 204 / 400 / 404 conformes, filtres
  `status`, `assigneeId` (dont `none`) et `search` opérationnels, `PATCH` capable de
  désassigner avec `assigneeId: null`.
- API complète côté routes : `GET /users` en lecture seule (4 utilisateurs, tri
  alphabétique), aucune écriture exposée.
- Backend couvert : 5 tests unitaires sur `TasksService` (service mocké, sans base) et
  5 tests e2e sur une base `prisma/test.db` recréée à chaque exécution. Tous verts.
- Conformité backend au PDF vérifiée point par point : CRUD, déplacement de colonne, champs
  obligatoires et optionnels, table `users` liée et récupérable, filtres et recherche,
  `class-validator` + pipe global, codes 201/204/400/404, CORS (vérifié par préflight),
  3+ unitaires et 1+ e2e. Seul manque trouvé : le script `start:prod`, ajouté.
- README rédigé pour la partie API ; ses commandes ont été lancées depuis la racine.

## Bloqueurs

Aucun. Le push, longtemps bloqué faute d'identifiant GitHub, est passé en **SSH** : la clé
`~/.ssh/id_rsa` était déjà autorisée sur le compte `BenFRK`. Le remote a été basculé de
`https` à `git@github.com:BenFRK/Tasky.git` pour que le push fonctionne sans token.

## Acquis

- Frontend fonctionnel : workspace `frontend/` (Next 15 App Router, Tailwind 3.4,
  React 19, Zustand 5), `lib/api.ts` comme seul point HTTP, store complet (6 actions
  imposées + filtres/modale) et sélecteurs dérivés sans copie.
- Board complet : cartes (titre, badge de priorité, extrait, initiales, ← / →, modifier,
  supprimer confirmé), colonnes avec compteur, toolbar (recherche + filtre assigné),
  modale création/édition validée côté client, états chargement / erreur / vide / aucun
  résultat.
- Front testé : 8 tests Jest + Testing Library (`taskStore`, `TaskCard`), API mockée.
- **Parcours validé dans le navigateur** par le donneur d'ordre : chargement, compteurs,
  déplacement ← / → et rollback, création, validation client, édition, désassignation,
  suppression confirmée, recherche insensible à la casse, filtre combiné, mobile 375 px.
- README finalisé : état du projet, commandes des deux applications, temps réellement passé
  (≈ 3 h 30 réparties par étape) et suites possibles.
- **Bonus B4** : documentation OpenAPI générée depuis les contrôleurs et les DTO, servie sur
  `/docs` (interface) et `/docs-json` (schéma). 7 routes, 3 tags, enums réutilisables,
  codes 201/204/400/404 documentés. Vérifié au runtime : les deux URL répondent 200 et le
  schéma contient bien les routes et les champs de `PATCH`.
- **Retouche du pied de carte** : le nom de l'assigné était sans contrainte de
  rétrécissement et poussait les boutons hors du cadre. Il est désormais tronqué (`min-w-0`
  + `truncate`), la rangée d'actions est `shrink-0 ml-auto` et la rangée passe à la ligne en
  dernier recours. Validé dans le navigateur par le donneur d'ordre ; 8 tests front verts.

## Prochaine étape proposée

Le dépôt est rendu, le bonus B4 (Swagger) est en place et l'interface est validée dans le
navigateur. Les autres bonus (B1 glisser-déposer, B2 filtres persistés, B3 `docker-compose`,
B5 pagination) sont **volontairement écartés** : le donneur d'ordre a demandé de s'arrêter là.
Rien n'est entamé sans accord.

## Décisions ouvertes

Aucune. Les décisions prises sont dans le registre de `architecture.md`, avec leur raison.
