import { INestApplication } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

/** Chemin de l'interface Swagger ; le JSON est servi sur `${SWAGGER_PATH}-json`. */
export const SWAGGER_PATH = 'docs'

/**
 * Monte la documentation OpenAPI. Les routes documentées sont celles réellement exposées :
 * les décorateurs vivent dans les contrôleurs et les DTO, il n'y a pas de copie du contrat
 * à maintenir ici. Voir la décision n°20 de `agents/architecture.md`.
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Tasky API')
    .setDescription(
      [
        'API REST du mini tableau de tâches : trois colonnes (`TODO`, `IN_PROGRESS`, `DONE`),',
        'priorités (`LOW`, `MEDIUM`, `HIGH`), assignation optionnelle à un utilisateur,',
        'filtres et recherche sur la liste.',
        '',
        'Le changement de colonne est un `PATCH /tasks/{id}` avec `status`.',
        '`assigneeId: null` désassigne une tâche ; le filtre accepte `assigneeId=none`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addTag('tasks', 'Tâches du board : lecture, création, modification, suppression')
    .addTag('users', 'Utilisateurs assignables (lecture seule)')
    .addTag('health', 'Vérification de disponibilité')
    .build()

  const document = SwaggerModule.createDocument(app, config, {
    // `findAll`, `create`… sont uniques par contrôleur : noms stables et lisibles côté client.
    operationIdFactory: (_controllerKey: string, methodKey: string) => methodKey,
  })

  SwaggerModule.setup(SWAGGER_PATH, app, document, {
    jsonDocumentUrl: `${SWAGGER_PATH}-json`,
    swaggerOptions: { displayRequestDuration: true, tryItOutEnabled: true },
  })
}
