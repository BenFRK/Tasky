# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Auditer la conformité du backend au PDF, corriger les écarts, puis rédiger le `README.md`.

**Date :** 2026-12-01
**Consigne d'origine :** « À propos du backend vérifie s'il y a quelque chose qui manque ou qui
n'est pas conforme au PDF, et si tout est bon là seulement tu écris le README. »

## Audit — exigences du PDF

| Exigence PDF | État | Vérification |
| --- | --- | --- |
| Lister, créer, consulter, modifier, supprimer | conforme | 5 routes, exercées au curl et en e2e |
| Passer d'une colonne à l'autre | conforme | `PATCH` `status` |
| Titre, statut, priorité, description optionnelle, assigné optionnel | conforme | schéma + DTO + défauts `TODO`/`MEDIUM` |
| Table `users` liée aux tâches, utilisateurs présents au lancement, récupérables | conforme | seed 4 utilisateurs, `GET /users` |
| Filtre statut, filtre assigné, recherche titre | conforme | y compris `assigneeId=none` |
| `class-validator` + `ValidationPipe` global, 400 lisibles | conforme | 400 sur titre vide, enum, champ inconnu, longueur |
| Codes 201 / 204 / 400 / 404 | conforme | tous observés |
| CORS activé | conforme | préflight `204` + `Access-Control-Allow-Origin` sur `localhost:3000`, aucune en-tête pour une origine inconnue |
| ≥ 3 unitaires + ≥ 1 e2e | conforme | 5 + 5 |

**Écart réel trouvé :** le script `start:prod` était référencé par `agents/commands.md` mais
n'existait pas dans `backend/package.json`. Ajouté (`node dist/main.js`) et vérifié au runtime.

**Écart hors backend :** le workspace `frontend/` n'existe pas, donc `npm run dev:web` échoue.
Le README ne peut pas encore documenter les commandes de l'interface ; la section le dit
explicitement.

## Ce qui a été fait

1. `backend/package.json` : ajout de `start:prod`.
2. Vérifications runtime : `npm run build` puis `npm run start:prod`, `GET /health` → 200,
   préflight CORS accepté depuis `http://localhost:3000` et refusé depuis `evil.example`,
   `?search=zustand` trouve « Brancher le store Zustand sur l'API » (insensible à la casse).
3. `README.md` : pitch, état du projet, structure, prérequis, installation, tableau des
   variables d'environnement, commandes, modèle de données et règles de validation, tableau des
   routes, choix techniques et raisons, tests, usage d'IA, temps passé, axes d'amélioration.
4. Les commandes écrites dans le README ont été **exécutées depuis la racine** : `npm test
   --workspace backend` (5/5), `npm run test:e2e --workspace backend` (5/5),
   `npm run db:seed --workspace backend` (« The seed command has been executed »).

## Fichiers touchés

- `README.md` (créé), `backend/package.json`
- Doc : `agents/commands.md`, `agents/roadmap.md` (R1 → R6), `agents/progress.md`,
  `agents/last-work.md`

## Décisions prises

- **`start:prod` ajouté** plutôt que corriger la doc : le script est plus court à retenir et
  c'est ce que la documentation décrivait déjà.
- **README rédigé maintenant, avec un état honnête** : la partie API est décrite et vérifiée,
  l'interface est annoncée comme non commencée plutôt que documentée à l'avance sur du vide.
- **Temps passé calculé sur l'historique Git** (≈ 2 h du premier commit aux tests) plutôt
  qu'estimé au ressenti ; à actualiser après le frontend.

## Points ouverts

- Interface Next.js + Zustand : à développer (Partie 2 du PDF, tests front compris).
- `README.md` à compléter (commandes et choix de l'interface, temps total) après le frontend.
- Push vers `origin` toujours en attente d'authentification.
- `GET /tasks` sans `assignee` imbriqué : toujours à confirmer par le donneur d'ordre.
