# Base de données

> Statut : `FAIT` — implémenté dans `backend/prisma/schema.prisma`, migration
> `20261201155711_init` appliquée, seed rejouable.
> **Toute modification du schéma doit mettre ce fichier à jour dans le même commit.**

## Choix — `DÉCIDÉ`

- SGBD : **SQLite** (fichier `dev.db`) via Prisma. Voir `architecture.md`.
- Deux tables : `Task` et `User`.
- Suppression d'un utilisateur : `onDelete: SetNull` sur `Task.assigneeId` — une tâche ne doit
  jamais disparaître parce qu'un membre d'équipe a été retiré.

## Modèle `User`

| Champ | Type | Règles | Notes |
| --- | --- | --- | --- |
| `id` | `String` | `@id @default(cuid())` | Identifiant technique |
| `name` | `String` | obligatoire, 1–80 car. | Nom affiché |
| `email` | `String` | `@unique`, format email | Sert d'identité, pas d'authentification |
| `createdAt` | `DateTime` | `@default(now())` | |

Pas de `password`, pas de rôle, pas de route de création : les utilisateurs viennent du seed.

## Modèle `Task`

| Champ | Type | Règles | Notes |
| --- | --- | --- | --- |
| `id` | `String` | `@id @default(cuid())` | |
| `title` | `String` | obligatoire, 1–120 car., trim | |
| `description` | `String?` | optionnel, ≤ 2000 car. | `null` si absent |
| `status` | `TaskStatus` | obligatoire, `@default(TODO)` | Enum, 3 valeurs |
| `priority` | `TaskPriority` | obligatoire, `@default(MEDIUM)` | Enum, 3 valeurs |
| `assigneeId` | `String?` | optionnel, FK → `User.id` | `SetNull` à la suppression du user |
| `assignee` | `User?` | relation | |
| `createdAt` | `DateTime` | `@default(now())` | |
| `updatedAt` | `DateTime` | `@updatedAt` | |

## Enums

```
enum TaskStatus   { TODO  IN_PROGRESS  DONE }   // À faire, En cours, Terminé
enum TaskPriority { LOW   MEDIUM       HIGH }   // Basse, Moyenne, Haute
```

Les valeurs techniques sont en anglais ; les libellés français (« À faire », « En cours »,
« Terminé ») vivent côté frontend dans une table de correspondance, pas en base.

Ces deux enums sont **mirrorés** dans `shared/index.ts` sous forme d'unions TypeScript
(`TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'`) : c'est le contrat commun API ↔ interface.
Ajouter ou renommer une valeur Prisma impose de modifier `shared/index.ts` **et** `db.md`.

**Enum sur SQLite — vérifié** : la limite historique de Prisma (pas d'enum sur SQLite) ne
s'applique plus à partir de la 6.x. `prisma validate` et la migration passent avec les enums
déclarés ; en base ils sont stockés en `TEXT`, la contrainte étant portée par le client
Prisma. Aucun contournement en `String` n'est donc nécessaire.

## Index

- `@@index([status])` — filtre principal.
- `@@index([assigneeId])` — filtre par personne.
- La recherche par titre utilise `contains` sur SQLite. **Piège** : SQLite est insensible à la
  casse en ASCII uniquement ; on documente la limite plutôt que d'ajouter une extension.

## Seed — `FAIT`

`backend/prisma/seed.ts`, exécuté par `npx prisma db seed` (configuré via la clé `prisma` du
`package.json` du backend). Idempotent : `upsert` sur `email` pour les utilisateurs, et
**identifiants fixes** (`user-alice`, `task-1`, …) pour les tâches, ce qui permet de relancer
`db seed` autant de fois que nécessaire — vérifié : deux exécutions laissent 4 utilisateurs et
8 tâches.

Utilisateurs de départ (4 à 5, avec des noms variés et des initiales distinctes) :

| Nom | Rôle |
| --- | --- |
| Alice Martin | Diurne, chargée de plusieurs tâches « En cours » |
| Bruno Diallo | |
| Chloé Nguyen | |
| David Okafor | Sert à vérifier l'état « non assigné » (aucune tâche) |

Quelques tâches d'exemple couvrant les **trois colonnes**, les **trois priorités**, une tâche
**sans description** et une tâche **sans assigné** : indispensable pour vérifier d'un coup
d'œil les compteurs, les badges et les filtres.

## Migration

```bash
cd backend
cp .env.example .env        # DATABASE_URL, PORT, CORS_ORIGIN
npx prisma migrate dev --name init   # création + application de la migration
npx prisma db seed
```

Migration appliquée : `prisma/migrations/20261201155711_init`. La base générée est
`prisma/dev.db`, ignorée par Git (`*.db`).

## Journal des modifications

| Date | Changement |
| --- | --- |
| — | Création de la documentation, schéma cible défini |
| 2026-12-01 | Schéma implémenté : migration `init` appliquée, 4 utilisateurs et 8 tâches seedés, enums confirmés sur SQLite |
