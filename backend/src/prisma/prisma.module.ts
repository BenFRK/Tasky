import { Global, Module } from '@nestjs/common'
import { PrismaService } from './prisma.service'

/**
 * Global : les modules métier (tasks, users) n'ont pas à réimporter Prisma.
 * Seuls les services utilisent PrismaService, jamais les contrôleurs.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
