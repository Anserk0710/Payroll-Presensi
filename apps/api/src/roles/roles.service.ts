// Mengimpor Injectable.
import { Injectable } from '@nestjs/common'

// Mengimpor PrismaService.
import { PrismaService } from '../prisma/prisma.service.js'

// Menandai service injectable.
@Injectable()
export class RolesService {
  // Menyuntikkan PrismaService.
  constructor(private prisma: PrismaService) {}

  // Mengambil semua role beserta permission-nya.
  async findAll() {
    // Query role dan permission.
    return this.prisma.role.findMany({
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    })
  }
}