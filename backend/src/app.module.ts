import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { HealthController } from './health/health.controller'
import { PrismaModule } from './prisma/prisma.module'
import { TasksModule } from './tasks/tasks.module'
import { UsersModule } from './users/users.module'

@Module({
  imports: [
    // Charge backend/.env dans process.env, disponible partout sans réimport.
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    TasksModule,
    UsersModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
