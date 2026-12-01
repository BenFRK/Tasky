# Avancement et périmètre

> Source de vérité : `test-technique-candidat.pdf`.
> Règle : **aucun bonus avant que la section « Obligatoire » soit entièrement cochée.**

## Obligatoire — API (NestJS)

| # | Exigence | État |
| --- | --- | --- |
| A1 | Scaffolding NestJS + Prisma + SQLite | `FAIT` |
| A2 | Modèles `Task` et `User` + migration + seed | `FAIT` |
| A3 | CRUD tâches (lister, créer, consulter, modifier, supprimer) | `FAIT` |
| A4 | Changement de colonne (via `PATCH` statut) | `FAIT` |
| A5 | Champ : titre, statut, priorité, description optionnelle, assigné optionnel | `FAIT` |
| A6 | Table `users` liée aux tâches + `GET /users` | `FAIT` |
| A7 | Filtre par statut, filtre par assigné, recherche par titre | `FAIT` |
| A8 | `class-validator` + `ValidationPipe` global, erreurs 400 lisibles | `FAIT` |
| A9 | Codes HTTP 201 / 204 / 400 / 404 corrects | `FAIT` |
| A10 | CORS activé | `FAIT` — `enableCors` dans `main.ts`, origine pilotée par `CORS_ORIGIN` |
| A11 | ≥ 3 tests unitaires métier | `FAIT` — 5 tests `TasksService`, verts |
| A12 | ≥ 1 test e2e (Jest + Supertest) | `FAIT` — 5 tests sur base dédiée, verts |

## Obligatoire — Interface (Next.js + Zustand)

| # | Exigence | État |
| --- | --- | --- |
| F1 | Scaffolding Next.js (App Router) + TypeScript | `FAIT` |
| F2 | Trois colonnes avec compteur en en-tête | `FAIT` — colonnes et compteurs en place, cartes à venir |
| F3 | Carte : titre, badge priorité, extrait description, assigné (initiales) | `FAIT` |
| F4 | Formulaire modale/panneau création + édition, choix de l'assigné | `FAIT` |
| F5 | Validation côté client | `FAIT` |
| F6 | Changement de statut (boutons ← / →) | `FAIT` |
| F7 | Suppression avec confirmation | `FAIT` |
| F8 | Recherche par titre + filtre par personne assignée | `FAIT` |
| F9 | États chargement / erreur / liste vide | `FAIT` — chargement, erreur + réessayer, vide, et « aucun résultat de filtre » distinct |
| F10 | Zustand porte tâches, utilisateurs, filtres, modale | `FAIT` |
| F11 | Actions typées `fetchTasks`, `addTask`, `updateTask`, `moveTask`, `assignTask`, `deleteTask` | `FAIT` |
| F12 | Tâches filtrées dérivées par sélecteurs (pas de double stockage) | `FAIT` |
| F13 | Changement de statut optimiste + rollback | `FAIT` (`moveTask`, test à écrire) |
| F14 | Types alignés avec le backend | `FAIT` — tout vient de `@kanban/shared` en `import type` |
| F15 | Mise en page utilisable sur mobile | `FAIT` — colonnes empilées et modale plein écran, validés dans le navigateur (375 px) |
| F16 | ≥ 2 tests : store + composant | `FAIT` — 8 tests (store + `TaskCard`) |

## Obligatoire — Rendu

| # | Exigence | État |
| --- | --- | --- |
| R1 | `README.md` : commandes d'installation, lancement, tests | `FAIT` — commandes des deux applications, toutes lancées depuis la racine |
| R2 | Variables d'environnement documentées + `.env.example` | `FAIT` — table dans le README, `backend/.env.example` versionné |
| R3 | Choix techniques et raisons (repris de `architecture.md`) | `FAIT` |
| R4 | Ce qui serait fait avec plus de temps | `FAIT` |
| R5 | Temps réellement passé | `FAIT` — ≈ 3 h 30, tableau par étape dans le README |
| R6 | Mention de l'usage d'outils d'IA | `FAIT` |
| R7 | Historique Git lisible (commits réguliers) | `FAIT` — 14 commits, un par étape livrable |
| R8 | Dépôt Git prêt, collaborateur ajouté si privé | `FAIT` — poussé en SSH sur `github.com/BenFRK/Tasky` (dépôt public, collaborateur inutile) |

## Bonus — seulement après le socle

| # | Bonus | État | Décision |
| --- | --- | --- | --- |
| B1 | Glisser-déposer (`@dnd-kit`) | `BONUS` | À évaluer en fin de parcours |
| B2 | Persistance des filtres (`persist` ou URL) | `BONUS` | Peu coûteux si le temps le permet |
| B3 | `docker-compose.yml` | `BONUS` | |
| B4 | Swagger | `FAIT` | `@nestjs/swagger` 11 : UI sur `/docs`, JSON sur `/docs-json`, schémas typés, codes réels documentés |
| B5 | Pagination / tri côté API | `BONUS` | Le seed est petit, valeur faible |
| B6 | Server Component pour le premier chargement | `BONUS` | **Écarté** : hydrater le store depuis le serveur dupliquerait les tâches (F12) ; le store reste l'unique source de vérité |

## Ordre de travail retenu

1. Docs (ce dossier) + `AGENTS.md`.
2. Backend : scaffold → Prisma → CRUD + validateurs + CORS → seed → tests.
3. Frontend : scaffold → types + `lib/api.ts` → store → board et cartes → modale → filtres et
   états → responsive → tests.
4. README de rendu.
5. Bonus si — et seulement si — tout le tableau obligatoire est coché.

## Journal

| Date | Événement |
| --- | --- |
| 2026-12-01 | Bonus B4 : documentation OpenAPI générée par décorateurs (`/docs`, `/docs-json`), 7 routes et 3 tags documentés, `PartialType` basculé sur `@nestjs/swagger` (dépendance `@nestjs/mapped-types` retirée) |
| 2026-12-01 | Rendu en ligne : push en SSH sur `origin/main` (15 commits), dépôt public accessible ; bloqueur d'authentification levé et R8 clos |
| 2026-12-01 | Socle clos : parcours complet (chargement, déplacement, création, édition, suppression, filtres, mobile) validé par le donneur d'ordre dans le navigateur ; F15, R1, R5 et R7 passés `FAIT` ; README finalisé (état, temps, suites possibles) |
| 2026-12-01 | Création de la documentation IA du projet |
| 2026-12-01 | Décisions tranchées : style **Tailwind CSS**, types partagés via package local **`shared/`** (npm workspaces) |
| 2026-12-01 | Composants du board : cartes (badge, extrait, initiales, ← / →, modifier, supprimer), colonnes, toolbar (recherche + filtre assigné), modale création/édition, confirmation de suppression ; 8 tests front verts |
| 2026-12-01 | Frontend scaffoldé : Next.js 15 + Tailwind 3.4, `lib/` (api, validate, format, constants, cn), store Zustand complet avec sélecteurs dérivés, page affichant les 3 colonnes et leurs compteurs |
| 2026-12-01 | Audit de conformité backend vs PDF : script `start:prod` manquant ajouté (référencé par la doc), CORS et recherche insensible à la casse vérifiés au runtime ; README rédigé |
| 2026-12-01 | Tests backend : 5 unitaires (service mocké) + 5 e2e (base `test.db` jetable), tous verts ; A11 et A12 clos |
| 2026-12-01 | `GET /users` en lecture seule (tri alphabétique), vérifié au curl ; A6 clos |
| 2026-12-01 | CRUD `tasks` complet : DTO validés (types partagés), filtres `status` / `assigneeId` (dont `none`) / `search`, codes HTTP vérifiés au curl |
| 2026-12-01 | Backend scaffoldé : NestJS 11 + Prisma 6.19, schéma `Task`/`User` migré, seed de 4 utilisateurs et 8 tâches, `GET /health` vérifié |
| 2026-12-01 | Monorepo npm workspaces en place : `package.json` racine, package `@kanban/shared` (types purs) lié et vérifié en `--strict` |
| 2026-12-01 | Décisions tranchées et justifiées : formulaire **manuel** (pas de `react-hook-form`) et premier chargement par **`useEffect` client** (B6 écarté) ; registre des décisions ajouté à `architecture.md` |
| 2026-12-01 | Remote `origin` déclaré vers `github.com/BenFRK/Tasky` (dépôt public, vide) ; push en attente d'un moyen d'authentification |
| 2026-12-01 | Dépôt Git initialisé sur `main` : `.gitignore` racine + premier commit `chore(agents)` regroupant la documentation |
| 2026-12-01 | Règle n°10 ajoutée : rédaction des commits (français, `type(scope): message`, corps si nécessaire, aucune attribution IA dans les messages) |
| 2026-12-01 | Garde-fous ajoutés à `AGENTS.md` (pas de décision autonome, description puis confirmation, ne rien présumer) et trace d'avancement en deux fichiers (`progress.md` global, `last-work.md` par tâche) |
