import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger'
import { User } from '@prisma/client'
import { UserResponse } from '../openapi/schemas'
import { UsersService } from './users.service'

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: 'Lister les utilisateurs assignables',
    description: 'Lecture seule, triée par nom. Aucune écriture n’est exposée.',
  })
  @ApiOkResponse({ type: UserResponse, isArray: true })
  findAll(): Promise<User[]> {
    return this.usersService.findAll()
  }
}
