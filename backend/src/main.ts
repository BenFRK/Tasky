import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { setupSwagger, SWAGGER_PATH } from './swagger'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
  })

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  app.enableShutdownHooks()

  setupSwagger(app)

  const port = Number(process.env.PORT ?? 3001)
  await app.listen(port)

  const logger = new Logger('Bootstrap')
  logger.log(`API prête sur http://localhost:${port}`)
  logger.log(`Documentation sur http://localhost:${port}/${SWAGGER_PATH}`)
}

void bootstrap()
