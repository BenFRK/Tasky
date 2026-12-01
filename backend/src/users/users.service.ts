import { Injectable } from '@nestjs/common'
import { User } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

/** Lecture seule : les utilisateurs viennent du seed, aucune gestion via l'API. */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<User[]> {
    // Ordre alphabétique : le sélecteur d'assigné reste stable d'un chargement à l'autre.
    return this.prisma.user.findMany({ orderBy: { name: 'asc' } })
  }
}
