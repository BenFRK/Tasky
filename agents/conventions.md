# Conventions de code

## Langue

| Élément | Langue |
| --- | --- |
| Code (variables, fonctions, types, routes, enums) | Anglais |
| Commentaires et documentation | Français |
| Interface utilisateur | Français |
| Messages d'erreur API | Anglais (format Nest natif) |

## Nommage

- Fichiers de composants React : `PascalCase.tsx`.
- Modules, hooks, utilitaires : `camelCase.ts`.
- Dossiers : `kebab-case` si composé.
- Enums et types : `PascalCase` ; membres d'enum en `SCREAMING_SNAKE_CASE`.
- Une fonction = un verbe (`fetchTasks`, `moveTask`), un booléen = `is/has/should`.

## TypeScript

- `strict: true` partout.
- Pas de `any` : `unknown` + garde de type si nécessaire.
- Les types partagés vivent **uniquement** dans `shared/index.ts` et s'importent via
  `@kanban/shared` en `import type`. Ne jamais redéclarer un type existant côté app.
- `shared/` ne contient ni code exécutable, ni constante, ni fonction.
- Toute modification d'un type partagé se répercute dans `db.md`, `api.md` et `frontend.md`.

## Backend

- Contrôleur = HTTP uniquement (routage, DTO, codes de retour).
- Service = logique métier, aucune notion de `Request`/`Response`.
- Prisma uniquement dans les services.
- Tout DTO est validé par `class-validator` — pas de validation manuelle dans le service.

## Frontend

- Composants serveur par défaut, `'use client'` seulement là où c'est nécessaire.
- Seul `lib/api.ts` fait des `fetch` ; seul le store appelle `lib/api.ts`.
- Pas de `useState` pour des données partagées : elles vont dans le store.
- Extraire un composant dès qu'un fichier dépasse ~150 lignes ou mélange deux responsabilités.

## Tailwind

- Utilitaires dans le JSX, pas de `style={{}}` sauf valeur réellement dynamique.
- `cn()` pour les classes conditionnelles ; pas de concaténation manuelle de chaînes.
- Ordre des classes stable : layout → espacement → typographie → couleur → état.
- Couleurs de statut/priorité uniquement via les tokens de `tailwind.config.ts`, jamais de
  code hexadécimal en dur dans un composant.
- Pas de `@apply` en masse : uniquement pour une combinaison répétée 3 fois ou plus.

## Git

Détail complet : **règle n°10 de `AGENTS.md`**. Résumé applicable ici :

- Messages **en français**, format `type(scope): message` — types `feat`, `fix`, `refactor`,
  `test`, `docs`, `chore` ; scopes `api`, `web`, `shared`, `agents`.
- Titre impératif ≤ 72 caractères. Corps uniquement quand le pourquoi n'est pas évident,
  et il explique la raison, pas le contenu du diff.
- Un commit = une intention ; pas de code cassé committé si c'est évitable.
- Mettre à jour `agents/` dans le même commit que le code concerné.
- Aucune attribution IA dans les messages : la déclaration d'usage d'IA vit dans le
  `README.md` de rendu.

## Fichiers à ne pas versionner

`node_modules`, `.next`, `dist`, `dev.db`, `.env`. Fournir un `.env.example` à jour.
