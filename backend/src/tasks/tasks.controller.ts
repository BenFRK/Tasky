import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger'
import { Task } from '@prisma/client'
import { TaskResponse } from '../openapi/schemas'
import { CreateTaskDto } from './dto/create-task.dto'
import { ListTasksQueryDto } from './dto/list-tasks-query.dto'
import { UpdateTaskDto } from './dto/update-task.dto'
import { TasksService } from './tasks.service'

@ApiTags('tasks')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({
    summary: 'Lister les tâches',
    description:
      'Filtres combinables, triées par date de création décroissante (les plus récentes d’abord).',
  })
  @ApiOkResponse({ type: TaskResponse, isArray: true })
  @ApiBadRequestResponse({ description: 'Filtre invalide, par exemple un statut inconnu.' })
  findAll(@Query() query: ListTasksQueryDto): Promise<Task[]> {
    return this.tasksService.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulter une tâche' })
  @ApiParam({ name: 'id', example: 'clx1a2b3c4d5e6f7g8h9i0j' })
  @ApiOkResponse({ type: TaskResponse })
  @ApiNotFoundResponse({ description: 'Aucune tâche avec cet identifiant.' })
  findOne(@Param('id') id: string): Promise<Task> {
    return this.tasksService.findOne(id)
  }

  @Post()
  @ApiOperation({
    summary: 'Créer une tâche',
    description:
      'Le statut vaut `TODO` par défaut et la priorité `MEDIUM`. Le titre est requis.',
  })
  @ApiCreatedResponse({ type: TaskResponse })
  @ApiBadRequestResponse({ description: 'Corps invalide ; le message liste les champs fautifs.' })
  @ApiNotFoundResponse({ description: 'L’utilisateur assigné n’existe pas.' })
  create(@Body() dto: CreateTaskDto): Promise<Task> {
    return this.tasksService.create(dto)
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Modifier une tâche (dont son statut)',
    description:
      'Champs partiels. C’est cette route qui déplace une tâche entre colonnes, via `status`.',
  })
  @ApiParam({ name: 'id', example: 'clx1a2b3c4d5e6f7g8h9i0j' })
  @ApiOkResponse({ type: TaskResponse })
  @ApiBadRequestResponse({ description: 'Corps invalide.' })
  @ApiNotFoundResponse({ description: 'Tâche ou utilisateur assigné inexistant.' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<Task> {
    return this.tasksService.update(id, dto)
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer une tâche' })
  @ApiParam({ name: 'id', example: 'clx1a2b3c4d5e6f7g8h9i0j' })
  @ApiNoContentResponse({ description: 'Tâche supprimée, sans corps de réponse.' })
  @ApiNotFoundResponse({ description: 'Aucune tâche avec cet identifiant.' })
  remove(@Param('id') id: string): Promise<void> {
    return this.tasksService.remove(id)
  }
}
