// Mengimpor exception dan Injectable.
import { Injectable, NotFoundException } from '@nestjs/common'

// Mengimpor PrismaService.
import { PrismaService } from '../prisma/prisma.service.js'

// Mengimpor DTO policy group.
import { CreatePolicyGroupDto } from './dto/create-policy-group.dto.js'
import { UpdatePolicyGroupDto } from './dto/update-policy-group.dto.js'

// Menandai service injectable.
@Injectable()
export class PolicyGroupsService {
  // Menyuntikkan PrismaService.
  constructor(private prisma: PrismaService) {}

  // Ambil semua policy group.
  async findAll() {
    // Query semua policy group.
    return this.prisma.policyGroup.findMany({
      orderBy: {
        name: 'asc',
      },
    })
  }

  // Buat policy group baru.
  async create(dto: CreatePolicyGroupDto) {
    // Insert policy group baru.
    return this.prisma.policyGroup.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description,
        isActive: dto.isActive ?? true,
      },
    })
  }

  // Update policy group.
  async update(id: string, dto: UpdatePolicyGroupDto) {
    // Cek apakah policy group ada.
    const existing = await this.prisma.policyGroup.findUnique({
      where: { id },
    })

    // Jika tidak ada, lempar error.
    if (!existing) {
      throw new NotFoundException('Policy group tidak ditemukan')
    }

    // Update policy group.
    return this.prisma.policyGroup.update({
      where: { id },
      data: dto,
    })
  }
}