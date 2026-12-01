import { execSync } from 'node:child_process'
import { existsSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { INestApplication, ValidationPipe } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '../src/app.module'

/**
 * Base **dédiée** (`prisma/test.db`), recréée à chaque exécution : les tests e2e ne
 * touchent jamais la base de développement. Voir `agents/testing.md`.
 */
const backendRoot = join(__dirname, '..')
const testDbPath = join(backendRoot, 'prisma', 'test.db')
process.env.DATABASE_URL = `file:${testDbPath}`

describe('Tasks (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    jest.setTimeout(60_000)

    // `db push --force-reset` recrée le schéma à vide : point de départ déterministe.
    execSync('npx prisma db push --force-reset --skip-generate', {
      cwd: backendRoot,
      env: { ...process.env, DATABASE_URL: `file:${testDbPath}` },
      stdio: 'ignore',
    })

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleRef.createNestApplication()
    // Même configuration que `main.ts` : sans elle, les 400 de validation ne se produiraient pas.
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    await app.init()
  })

  afterAll(async () => {
    await app.close()
    if (existsSync(testDbPath)) {
      unlinkSync(testDbPath)
    }
  })

  it('GET /tasks répond 200 avec une liste vide sur une base neuve', async () => {
    const response = await request(app.getHttpServer()).get('/tasks').expect(200)

    expect(response.body).toEqual([])
  })

  it('POST /tasks crée une tâche valide en 201', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: '  Tâche e2e  ', priority: 'HIGH' })
      .expect(201)

    expect(response.body).toMatchObject({
      title: 'Tâche e2e', // trim appliqué par le DTO
      status: 'TODO', // valeur par défaut du schéma
      priority: 'HIGH',
      description: null,
      assigneeId: null,
    })
    expect(response.body.id).toEqual(expect.any(String))
  })

  it('POST /tasks refuse un titre vide en 400 avec un message lisible', async () => {
    const response = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: '   ' })
      .expect(400)

    expect(response.body.statusCode).toBe(400)
    expect(response.body.message).toEqual([
      'title must be between 1 and 120 characters',
    ])
  })

  it('PATCH /tasks/:id répond 404 sur une tâche inexistante', async () => {
    const response = await request(app.getHttpServer())
      .patch('/tasks/inexistant')
      .send({ status: 'DONE' })
      .expect(404)

    expect(response.body.message).toBe('Task with id "inexistant" not found')
  })

  it('DELETE /tasks/:id répond 204 puis 404 sur la même tâche', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'À supprimer' })
      .expect(201)

    await request(app.getHttpServer())
      .delete(`/tasks/${created.body.id}`)
      .expect(204)

    await request(app.getHttpServer())
      .get(`/tasks/${created.body.id}`)
      .expect(404)
  })
})
