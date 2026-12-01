# Store Zustand

> Statut : `EN COURS`. **Toute action ajoutée ou modifiée met ce fichier à jour.**
> Fichier cible : `frontend/store/taskStore.ts`.

## Principe

Le store est **la seule source de vérité de l'état client** : tâches, utilisateurs, filtres,
état de la modale. Les composants ne dupliquent jamais ces données en local.

Les listes filtrées ne sont **pas** stockées : elles sont dérivées par des sélecteurs.

## Shape — `PROPOSÉ`

```ts
type UIState = {
  tasks: Task[]
  users: User[]
  isLoading: boolean
  error: string | null
  filters: { search: string; status: TaskStatus | 'ALL'; assigneeId: string | 'ALL' | 'NONE' }
  modal: { isOpen: boolean; editingTaskId: string | null }
  pendingTaskIds: string[]      // tâches avec une requête en vol (optimisme)
}
```

## Actions typées (exigées par le PDF)

| Action | Signature | Effet |
| --- | --- | --- |
| `fetchTasks` | `() => Promise<void>` | Charge tâches + utilisateurs, gère `isLoading` / `error` |
| `addTask` | `(input: CreateTaskInput) => Promise<void>` | `POST`, ajoute la tâche renvoyée |
| `updateTask` | `(id: string, patch: UpdateTaskInput) => Promise<void>` | `PATCH`, remplace la tâche |
| `moveTask` | `(id: string, status: TaskStatus) => Promise<void>` | **Optimiste** + rollback |
| `assignTask` | `(id: string, assigneeId: string \| null) => Promise<void>` | `PATCH assigneeId` |
| `deleteTask` | `(id: string) => Promise<void>` | `DELETE`, retire la tâche |

Actions complémentaires (UI, pas dans la liste imposée) : `setFilters`, `resetFilters`,
`openModal(taskId?)`, `closeModal`.

`fetchTasks` est appelée **une seule fois**, depuis le `useEffect` de `page.tsx` au montage
(voir `frontend.md`). Aucun autre composant ne déclenche de chargement.

**Décision** — `moveTask` et `assignTask` n'appellent pas `updateTask` en interne mais passent
par le même helper privé `patchTask` : signature imposée respectée sans dupliquer le rollback.

## Sélecteurs dérivés

```ts
selectFilteredTasks(state)   // search (titre, insensible à la casse) + status + assigneeId
selectTasksByStatus(state)   // Record<TaskStatus, Task[]> — une passe pour les 3 colonnes
selectCountByStatus(state)
selectTaskById(id)           // tâche en cours d'édition
```

Règle : **aucune copie du tableau filtré dans le store.** Un composant qui a besoin d'une
colonne appelle `selectTasksByStatus` (ou un sélecteur paramétré par statut).

## Optimisme — `moveTask`

1. Sauvegarde l'ancien `status`.
2. Met à jour le store immédiatement (+ ajoute l'id à `pendingTaskIds`).
3. Appelle l'API.
4. En cas d'échec : restaure l'ancien `status`, positionne `error`, retire l'id de `pending`.
5. En succès : remplace la tâche par la version renvoyée par l'API.

La carte en vol reçoit un style discret (opacité / curseur) pour signaler l'attente.

## Appels API

Le store importe `lib/api.ts`. Aucune `fetch` ailleurs. Toute erreur HTTP est convertie en
message lisible avant d'atteindre `error`.

## Tests

Voir `testing.md` : au moins un test unitaire de store est exigé par le PDF (chemin nominal
+ rollback optimiste + sélecteur de filtre).
