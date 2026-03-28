// Mengimpor controller helper.
import { Body, Controller, Get, Param, Patch } from '@nestjs/common'

// Mengimpor Swagger helper.
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

// Mengimpor decorator permission.
import { Permissions } from '../common/decorators/permissions.decorator.js'

// Mengimpor DTO users.
import { UpdateUserOrganizationDto } from './dto/update-user-organization.dto.js'
import { UpdateUserPolicyDto } from './dto/update-user-policy.dto.js'
import { UpdateUserRolesDto } from './dto/update-user-roles.dto.js'
import { UpdateUserScopesDto } from './dto/update-user-scopes.dto.js'

// Mengimpor service users.
import { UsersService } from './users.service.js'

// Menandai controller users.
@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  // Menyuntikkan service users.
  constructor(private usersService: UsersService) {}

  // Endpoint list user management.
  @Permissions('users.read')
  @Get()
  async findAll() {
    // Ambil semua user.
    const users = await this.usersService.findAll()

    // Return response.
    return {
      success: true,
      message: 'Daftar user berhasil diambil',
      data: users,
    }
  }

  // Endpoint assign role.
  @Permissions('roles.assign')
  @Patch(':id/roles')
  async updateRoles(
    // ID user target.
    @Param('id') userId: string,
    // DTO role baru.
    @Body() dto: UpdateUserRolesDto,
  ) {
    // Update roles user.
    const user = await this.usersService.updateRoles(userId, dto)

    // Return response.
    return {
      success: true,
      message: 'Role user berhasil diubah',
      data: user,
    }
  }

  // Endpoint assign policy group.
  @Permissions('users.manage')
  @Patch(':id/policy')
  async updatePolicy(
    // ID user target.
    @Param('id') userId: string,
    // DTO policy baru.
    @Body() dto: UpdateUserPolicyDto,
  ) {
    // Update policy user.
    const user = await this.usersService.updatePolicy(userId, dto)

    // Return response.
    return {
      success: true,
      message: 'Policy group user berhasil diubah',
      data: user,
    }
  }

  // Endpoint update organisasi user.
  @Permissions('users.manage')
  @Patch(':id/organization')
  async updateOrganization(
    // ID user target.
    @Param('id') userId: string,
    // DTO organisasi baru.
    @Body() dto: UpdateUserOrganizationDto,
  ) {
    // Update organisasi user.
    const user = await this.usersService.updateOrganization(userId, dto)

    // Return response.
    return {
      success: true,
      message: 'Organisasi user berhasil diubah',
      data: user,
    }
  }

  // Endpoint update scopes user.
  @Permissions('users.manage')
  @Patch(':id/scopes')
  async updateScopes(
    // ID user target.
    @Param('id') userId: string,
    // DTO scope baru.
    @Body() dto: UpdateUserScopesDto,
  ) {
    // Update scopes user.
    const user = await this.usersService.updateScopes(userId, dto)

    // Return response.
    return {
      success: true,
      message: 'Scope access user berhasil diubah',
      data: user,
    }
  }
}