# Avancement global du projet

> Vue d'ensemble, volontairement courte. Pour le détail du dernier pas, voir
> `last-work.md`. Pour la checklist des exigences du PDF, voir `roadmap.md`.
> À mettre à jour à la fin de chaque tâche (règle n°7 de `AGENTS.md`).

**Dernière mise à jour :** 2026-12-01

## Où en est le projet

Phase de cadrage. La documentation IA est en place et le dépôt Git est initialisé sur la
branche `main`, remote `origin` déclaré vers `github.com/BenFRK/Tasky`) ; le code applicatif
n'a pas commencé. Le `push` est en attente : l'environnement n'a aucun identifiant GitHub.

| Étape | État |
| --- | --- |
| Documentation IA (`agents/` + `AGENTS.md`) | `FAIT` |
| Dépôt Git local + `.gitignore` | `FAIT` |
| Remote Git et collaborateur (R8) | `EN COURS` — remote `origin` déclaré, premier `push` bloqué faute d'authentification |
| Workspace npm racine + package `shared/` | `FAIT` |
| Backend NestJS + Prisma (A1 → A12) | `FAIT` — CRUD, users, validation, 5 unitaires et 5 e2e verts |
| Frontend Next.js + Zustand (F1 → F16) | `À FAIRE` |
| README de rendu + Git (R1 → R8) | `À FAIRE` |
| Bonus (B1 → B6) | `BLOQUÉ` — après le socle obligatoire |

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

- **Push vers `origin`** : échec `could not read Username for 'https://github.com'`. Cet
  environnement n'a ni `gh`, ni credential helper, ni token. Trois issues possibles :
  PAT fourni, clé SSH générée puis autorisée sur GitHub, ou push exécuté depuis la machine
  du donneur d'ordre.

## Prochaine étape proposée

Le workspace `frontend/` n'existe pas encore : `npm run dev:web` échoue, et le README ne
peut pas documenter l'interface tant qu'elle n'est pas écrite. C'est donc le prochain
chantier.

Passer au frontend : scaffold Next.js + Tailwind, store Zustand et affichage des trois
colonnes (F1 → F4), qui débloque les tests front exigés par le PDF. Non entamé : attend
l'accord du donneur d'ordre.

## Décisions ouvertes

Aucune. Les décisions prises sont dans le registre de `architecture.md`, avec leur raison.
