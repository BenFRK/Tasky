# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Scaffolder le frontend Next.js avec Tailwind et le store Zustand.

**Date :** 2026-12-01
**Consigne d'origine :** « Scaffolde le frontend Next.js avec Tailwind et le store Zustand. »

## Ce qui a été fait

1. Workspace `frontend/` : `package.json` (Next 15.5, React 19, Zustand 5, Tailwind 3.4),
   `tsconfig.json` strict avec alias `@/*`, `next.config.ts`, `postcss.config.mjs`,
   `tailwind.config.ts` (tokens `status.*` et `priority.*`), `.env.example`
   (`NEXT_PUBLIC_API_URL`).
2. `app/` : `layout.tsx` (lang fr, métadonnées), `globals.css` (directives Tailwind + fond),
   `page.tsx` (`'use client'`) qui amorce le store une seule fois via `useEffect` + `useRef`
   (contre le double appel du StrictMode).
3. `lib/` : `api.ts` (seul module HTTP, une fonction par route, erreurs Nest traduites en
   phrase lisible), `constants.ts` (`COLUMNS`, `PRIORITY_META`, `PRIORITY_OPTIONS`,
   `STATUS_ORDER`), `validate.ts` (mêmes limites que le backend), `format.ts`
   (initiales, extrait), `cn.ts`.
4. `store/taskStore.ts` : tâches, utilisateurs, `isLoading`, `error`, filtres, modale,
   `pendingTaskIds` ; les 6 actions imposées par le PDF (`fetchTasks`, `addTask`,
   `updateTask`, `moveTask`, `assignTask`, `deleteTask`) plus `setFilters`, `resetFilters`,
   `openModal`, `closeModal` ; sélecteurs dérivés `selectFilteredTasks`,
   `selectTasksByStatus`, `selectCountByStatus`, `selectTaskById`, `selectHasActiveFilters`.
5. `page.tsx` affiche les trois colonnes, leur compteur, l'état de chargement, la bannière
   d'erreur avec « Réessayer » et l'état vide. Les cartes et la toolbar restent à écrire.

## Fichiers touchés

- `frontend/**` (créé), `package-lock.json`
- Doc : `agents/frontend.md`, `agents/roadmap.md`, `agents/progress.md`, `agents/last-work.md`

## Décisions prises

- **Tailwind 3.4 avec `tailwind.config.ts` + `postcss.config.mjs`**, comme le décrivait
  `frontend.md`, plutôt que Tailwind 4 (config CSS-first) : la doc fait foi et la v3 est
  stable avec Next 15.
- **`useShallow` de Zustand** pour `selectCountByStatus`, qui renvoie un objet neuf : sans
  lui, `useSyncExternalStore` re-rendrait en boucle.
- **Garde `useRef` sur le chargement initial** : en développement, React StrictMode monte
  deux fois et déclencherait deux `GET /tasks`.
- **Page volontairement minimale** : elle prouve que l'amorçage du store et les sélecteurs
  fonctionnent, sans préempter le découpage en composants (F3 → F9).

## Vérifications

- `npm install` à la racine : workspaces liés, `next@15.5.29`, `zustand@5.1.0`,
  `tailwindcss@3.4.19`.
- `npx tsc --noEmit` dans `frontend/` : code 0.
- `npm run build` dans `frontend/` : build de production réussi, route `/` statique prête.
- Runtime réel : API démarrée (`/health` 200) et `next dev` sur le port 3000 ; `GET /` répond
  **HTTP 200** et le HTML contient « Tasky », les trois colonnes, « Interface en construction »
  et l'état vide. Les deux serveurs ont été arrêtés ensuite (ports libres).
- **Non vérifié** : le rendu après le `fetch` client (compteurs réels) n'a pas été observé
  dans un navigateur — cela relèvera des tests de store, et non d'une capture.

## Points ouverts

- Composants `components/**` (carte, colonne, toolbar, modale, confirmation) et tests front
  (F3 → F9, F16) restent à écrire.
- Le README doit être complété avec les commandes et le temps de l'interface.
- Push vers `origin` toujours en attente d'authentification.
- `GET /tasks` sans `assignee` imbriqué : toujours à confirmer par le donneur d'ordre.
