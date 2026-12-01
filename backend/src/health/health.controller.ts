import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { HealthResponse } from '../openapi/schemas'

/** Vérification de démarrage en développement — voir `agents/api.md`. */
@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Vérifier que l’API répond' })
  @ApiOkResponse({ type: HealthResponse })
  check(): { status: 'ok' } {
    return { status: 'ok' }
  }
}
