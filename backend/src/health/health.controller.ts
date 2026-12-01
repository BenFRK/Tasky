import { Controller, Get } from '@nestjs/common'

/** Vérification de démarrage en développement — voir `agents/api.md`. */
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' }
  }
}
