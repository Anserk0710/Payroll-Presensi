// Mengimpor decorator controller.
import { Controller, Get } from '@nestjs/common'

// Mengimpor Swagger helper.
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

// Mengimpor decorator permission.
import { Permissions } from '../common/decorators/permissions.decorator.js'

// Mengimpor RolesService.
import { RolesService } from './roles.service.js'

// Menandai controller roles.
@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  // Menyuntikkan service.
  constructor(private rolesService: RolesService) {}

  // Endpoint membaca semua role.
  @Permissions('roles.read')
  @Get()
  async findAll() {
    // Ambil semua role.
    const roles = await this.rolesService.findAll()

    // Return response envelope.
    return {
      success: true,
      message: 'Daftar role berhasil diambil',
      data: roles.map((role) => ({
        id: role.id,
        code: role.code,
        name: role.name,
        description: role.description,
        permissions: role.rolePermissions.map((item) => ({
          id: item.permission.id,
          code: item.permission.code,
          name: item.permission.name,
        })),
      })),
    }
  }
}