// Mengimpor controller helper.
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common'

// Mengimpor Swagger helper.
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

// Mengimpor permission decorator.
import { Permissions } from '../common/decorators/permissions.decorator.js'

// Mengimpor service organization.
import { OrganizationService } from './organization.service.js'

// Mengimpor DTO organization.
import { CreateBranchDto } from './dto/create-branch.dto.js'
import { CreateDepartmentDto } from './dto/create-department.dto.js'
import { CreatePositionDto } from './dto/create-position.dto.js'
import { CreateTeamDto } from './dto/create-team.dto.js'
import { UpdateBranchDto } from './dto/update-branch.dto.js'
import { UpdateDepartmentDto } from './dto/update-department.dto.js'
import { UpdatePositionDto } from './dto/update-position.dto.js'
import { UpdateTeamDto } from './dto/update-team.dto.js'

// Menandai controller organization.
@ApiTags('Organization')
@ApiBearerAuth()
@Controller('organization')
export class OrganizationController {
  // Menyuntikkan service organization.
  constructor(private organizationService: OrganizationService) {}

  // List branch.
  @Permissions('organization.read')
  @Get('branches')
  async findBranches() {
    // Query semua branch.
    const items = await this.organizationService.findBranches()

    // Return response.
    return {
      success: true,
      message: 'Daftar branch berhasil diambil',
      data: items,
    }
  }

  // Create branch.
  @Permissions('organization.manage')
  @Post('branches')
  async createBranch(@Body() dto: CreateBranchDto) {
    // Buat branch baru.
    const item = await this.organizationService.createBranch(dto)

    // Return response.
    return {
      success: true,
      message: 'Branch berhasil dibuat',
      data: item,
    }
  }

  // Update branch.
  @Permissions('organization.manage')
  @Patch('branches/:id')
  async updateBranch(@Param('id') id: string, @Body() dto: UpdateBranchDto) {
    // Update branch.
    const item = await this.organizationService.updateBranch(id, dto)

    // Return response.
    return {
      success: true,
      message: 'Branch berhasil diubah',
      data: item,
    }
  }

  // List department.
  @Permissions('organization.read')
  @Get('departments')
  async findDepartments() {
    // Query semua department.
    const items = await this.organizationService.findDepartments()

    // Return response.
    return {
      success: true,
      message: 'Daftar department berhasil diambil',
      data: items,
    }
  }

  // Create department.
  @Permissions('organization.manage')
  @Post('departments')
  async createDepartment(@Body() dto: CreateDepartmentDto) {
    // Buat department baru.
    const item = await this.organizationService.createDepartment(dto)

    // Return response.
    return {
      success: true,
      message: 'Department berhasil dibuat',
      data: item,
    }
  }

  // Update department.
  @Permissions('organization.manage')
  @Patch('departments/:id')
  async updateDepartment(
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    // Update department.
    const item = await this.organizationService.updateDepartment(id, dto)

    // Return response.
    return {
      success: true,
      message: 'Department berhasil diubah',
      data: item,
    }
  }

  // List team.
  @Permissions('organization.read')
  @Get('teams')
  async findTeams() {
    // Query semua team.
    const items = await this.organizationService.findTeams()

    // Return response.
    return {
      success: true,
      message: 'Daftar team berhasil diambil',
      data: items,
    }
  }

  // Create team.
  @Permissions('organization.manage')
  @Post('teams')
  async createTeam(@Body() dto: CreateTeamDto) {
    // Buat team baru.
    const item = await this.organizationService.createTeam(dto)

    // Return response.
    return {
      success: true,
      message: 'Team berhasil dibuat',
      data: item,
    }
  }

  // Update team.
  @Permissions('organization.manage')
  @Patch('teams/:id')
  async updateTeam(@Param('id') id: string, @Body() dto: UpdateTeamDto) {
    // Update team.
    const item = await this.organizationService.updateTeam(id, dto)

    // Return response.
    return {
      success: true,
      message: 'Team berhasil diubah',
      data: item,
    }
  }

  // List position.
  @Permissions('organization.read')
  @Get('positions')
  async findPositions() {
    // Query semua position.
    const items = await this.organizationService.findPositions()

    // Return response.
    return {
      success: true,
      message: 'Daftar position berhasil diambil',
      data: items,
    }
  }

  // Create position.
  @Permissions('organization.manage')
  @Post('positions')
  async createPosition(@Body() dto: CreatePositionDto) {
    // Buat position baru.
    const item = await this.organizationService.createPosition(dto)

    // Return response.
    return {
      success: true,
      message: 'Position berhasil dibuat',
      data: item,
    }
  }

  // Update position.
  @Permissions('organization.manage')
  @Patch('positions/:id')
  async updatePosition(
    @Param('id') id: string,
    @Body() dto: UpdatePositionDto,
  ) {
    // Update position.
    const item = await this.organizationService.updatePosition(id, dto)

    // Return response.
    return {
      success: true,
      message: 'Position berhasil diubah',
      data: item,
    }
  }
}