import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * Idempotent : identifiants fixes + `upsert`, le seed peut être relancé sans dupliquer.
 * Voir `agents/db.md` — quatre utilisateurs, tâches couvrant les trois colonnes, les trois
 * priorités, une tâche sans description et une tâche sans assigné.
 */

const users = [
  { id: 'user-alice', name: 'Alice Martin', email: 'alice.martin@example.com' },
  { id: 'user-bruno', name: 'Bruno Diallo', email: 'bruno.diallo@example.com' },
  { id: 'user-chloe', name: 'Chloé Nguyen', email: 'chloe.nguyen@example.com' },
  // Aucune tâche assignée : sert à vérifier l'état « non assigné ».
  { id: 'user-david', name: 'David Okafor', email: 'david.okafor@example.com' },
]

const tasks = [
  {
    id: 'task-1',
    title: 'Rédiger le cahier des charges',
    description:
      "Lister les écrans, les routes de l'API et les critères d'acceptation du tableau de tâches.",
    status: TaskStatus.TODO,
    priority: TaskPriority.HIGH,
    assigneeId: 'user-alice',
  },
  {
    id: 'task-2',
    title: 'Choisir les couleurs des colonnes',
    description: null, // tâche sans description
    status: TaskStatus.TODO,
    priority: TaskPriority.LOW,
    assigneeId: null, // tâche sans assigné
  },
  {
    id: 'task-3',
    title: 'Préparer le jeu de données de démonstration',
    description: 'Quelques utilisateurs et une dizaine de tâches suffisent pour la démo.',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    assigneeId: 'user-bruno',
  },
  {
    id: 'task-4',
    title: 'Brancher le store Zustand sur l’API',
    description: "Chargement des tâches et des utilisateurs, gestion des états d'erreur.",
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    assigneeId: 'user-alice',
  },
  {
    id: 'task-5',
    title: 'Écrire les tests du service',
    description: 'Au moins trois cas : création, changement de statut, suppression.',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.MEDIUM,
    assigneeId: 'user-alice',
  },
  {
    id: 'task-6',
    title: 'Vérifier l’affichage sur mobile',
    description: 'Colonnes empilées et boutons de déplacement atteignables au doigt.',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.LOW,
    assigneeId: 'user-chloe',
  },
  {
    id: 'task-7',
    title: 'Mettre en place le projet NestJS',
    description: 'Modules, Prisma, validation globale et CORS.',
    status: TaskStatus.DONE,
    priority: TaskPriority.HIGH,
    assigneeId: 'user-bruno',
  },
  {
    id: 'task-8',
    title: 'Rédiger le README',
    description: null,
    status: TaskStatus.DONE,
    priority: TaskPriority.MEDIUM,
    assigneeId: 'user-chloe',
  },
]

async function main(): Promise<void> {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    })
  }

  for (const task of tasks) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: task,
      create: task,
    })
  }

  const [userCount, taskCount] = await Promise.all([
    prisma.user.count(),
    prisma.task.count(),
  ])
  console.log(`Seed terminé : ${userCount} utilisateurs, ${taskCount} tâches.`)
}

main()
  .catch((error: unknown) => {
    console.error('Échec du seed :', error)
    process.exitCode = 1
  })
  .finally(() => {
    void prisma.$disconnect()
  })
