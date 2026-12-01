/**
 * Types partagés entre l'API (NestJS) et l'interface (Next.js).
 *
 * Règles :
 * - Types uniquement : aucun code exécutable dans ce package.
 * - Toujours importé en `import type` côté applications.
 * - Toute évolution met à jour `agents/db.md`, `agents/api.md` et `agents/frontend.md`.
 */

/** Colonnes du board. Miroir de l'enum Prisma `TaskStatus`. */
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

/** Niveaux de priorité. Miroir de l'enum Prisma `TaskPriority`. */
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

/** Utilisateur du seed. Lecture seule via `GET /users`. */
export interface User {
  id: string
  name: string
  email: string
  /** ISO 8601 */
  createdAt: string
}

/** Tâche telle que renvoyée par l'API. */
export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string | null
  /** ISO 8601 */
  createdAt: string
  /** ISO 8601 */
  updatedAt: string
}

/** Corps de `POST /tasks`. Les champs optionnels ont une valeur par défaut en base. */
export interface CreateTaskInput {
  title: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  assigneeId?: string | null
}

/** Corps de `PATCH /tasks/:id`. Chaque champ présent remplace la valeur en base. */
export type UpdateTaskInput = Partial<CreateTaskInput>

/** Query params de `GET /tasks`. */
export interface TaskFilters {
  /** Recherche insensible à la casse sur le titre. */
  search?: string
  status?: TaskStatus
  /** Identifiant d'un utilisateur, ou `'none'` pour les tâches non assignées. */
  assigneeId?: string | 'none'
}
