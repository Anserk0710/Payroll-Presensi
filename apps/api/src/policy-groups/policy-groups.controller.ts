// Mengimpor controller helpers.
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common'

// Mengimpor Swagger helper.
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

// Mengimpor permission decorator.
import { Permissions } from '../common/decorators/permissions.decorator.js'

// Mengimpor DTO policy groups.
import { CreatePolicyGroupDto } from './dto/create-policy-group.dto.js'
import { UpdatePolicyGroupDto } from './dto/update-policy-group.dto.js'

// Mengimpor service policy groups.
import { PolicyGroupsService } from './policy-groups.service.js'

// Menandai controller policy groups.
@ApiTags('Policy Groups')
@ApiBearerAuth()
@Controller('policy-groups')
export class PolicyGroupsController {
  // Menyuntikkan service.
  constructor(private policyGroupsService: PolicyGroupsService) {}

  // Endpoint list policy groups.
  @Permissions('policy-groups.read')
  @Get()
  async findAll() {
    // Ambil semua policy groups.
    const items = await this.policyGroupsService.findAll()

    // Return response.
    return {
      success: true,
      message: 'Daftar policy group berhasil diambil',
      data: items,
    }
  }

  // Endpoint create policy group.
  @Permissions('policy-groups.manage')
  @Post()
  async create(@Body() dto: CreatePolicyGroupDto) {
    // Buat policy group baru.
    const item = await this.policyGroupsService.create(dto)

    // Return response.
    return {
      success: true,
      message: 'Policy group berhasil dibuat',
      data: item,
    }
  }

  // Endpoint update policy group.
  @Permissions('policy-groups.manage')
  @Patch(':id')
  async update(
    // ID policy group target.
    @Param('id') id: string,
    // DTO update.
    @Body() dto: UpdatePolicyGroupDto,
  ) {
    // Update policy group.
    const item = await this.policyGroupsService.update(id, dto)

    // Return response.
    return {
      success: true,
      message: 'Policy group berhasil diubah',
      data: item,
    }
  }
}