// Mengimpor exception yang diperlukan.
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'

// Mengimpor PrismaService.
import { PrismaService } from '../prisma/prisma.service.js'

// Mengimpor DTO organization.
import { CreateBranchDto } from './dto/create-branch.dto.js'
import { CreateDepartmentDto } from './dto/create-department.dto.js'
import { CreatePositionDto } from './dto/create-position.dto.js'
import { CreateTeamDto } from './dto/create-team.dto.js'
import { UpdateBranchDto } from './dto/update-branch.dto.js'
import { UpdateDepartmentDto } from './dto/update-department.dto.js'
import { UpdatePositionDto } from './dto/update-position.dto.js'
import { UpdateTeamDto } from './dto/update-team.dto.js'

// Menandai service injectable.
@Injectable()
export class OrganizationService {
  // Menyuntikkan PrismaService.
  constructor(private prisma: PrismaService) {}

  // Ambil semua branch.
  async findBranches() {
    // Query branch.
    return this.prisma.branch.findMany({
      orderBy: { name: 'asc' },
    })
  }

  // Buat branch baru.
  async createBranch(dto: CreateBranchDto) {
    // Insert branch baru.
    return this.prisma.branch.create({
      data: {
        code: dto.code,
        name: dto.name,
        isActive: dto.isActive ?? true,
      },
    })
  }

  // Update branch.
  async updateBranch(id: string, dto: UpdateBranchDto) {
    // Pastikan branch ada.
    const existing = await this.prisma.branch.findUnique({
      where: { id },
    })

    // Jika tidak ada, lempar error.
    if (!existing) {
      throw new NotFoundException('Branch tidak ditemukan')
    }

    // Update branch.
    return this.prisma.branch.update({
      where: { id },
      data: dto,
    })
  }

  // Ambil semua department.
  async findDepartments() {
    // Query department lengkap dengan branch.
    return this.prisma.department.findMany({
      include: {
        branch: true,
      },
      orderBy: { name: 'asc' },
    })
  }

  // Buat department baru.
  async createDepartment(dto: CreateDepartmentDto) {
    // Pastikan branch induk valid.
    const branch = await this.prisma.branch.findUnique({
      where: { id: dto.branchId },
    })

    // Jika branch tidak valid, tolak.
    if (!branch) {
      throw new BadRequestException('Branch tidak valid')
    }

    // Insert department baru.
    return this.prisma.department.create({
      data: {
        code: dto.code,
        name: dto.name,
        branchId: dto.branchId,
        isActive: dto.isActive ?? true,
      },
      include: {
        branch: true,
      },
    })
  }

  // Update department.
  async updateDepartment(id: string, dto: UpdateDepartmentDto) {
    // Jika branchId dikirim, pastikan valid.
    if (dto.branchId) {
      const branch = await this.prisma.branch.findUnique({
        where: { id: dto.branchId },
      })

      // Jika branch tidak ada, tolak.
      if (!branch) {
        throw new BadRequestException('Branch tidak valid')
      }
    }

    // Update department.
    return this.prisma.department.update({
      where: { id },
      data: dto,
      include: {
        branch: true,
      },
    })
  }

  // Ambil semua team.
  async findTeams() {
    // Query team lengkap dengan department dan branch.
    return this.prisma.team.findMany({
      include: {
        department: {
          include: {
            branch: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    })
  }

  // Buat team baru.
  async createTeam(dto: CreateTeamDto) {
    // Pastikan department valid.
    const department = await this.prisma.department.findUnique({
      where: { id: dto.departmentId },
    })

    // Jika department tidak valid, tolak.
    if (!department) {
      throw new BadRequestException('Department tidak valid')
    }

    // Insert team baru.
    return this.prisma.team.create({
      data: {
        code: dto.code,
        name: dto.name,
        departmentId: dto.departmentId,
        isActive: dto.isActive ?? true,
      },
      include: {
        department: {
          include: {
            branch: true,
          },
        },
      },
    })
  }

  // Update team.
  async updateTeam(id: string, dto: UpdateTeamDto) {
    // Jika departmentId dikirim, pastikan valid.
    if (dto.departmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: dto.departmentId },
      })

      // Jika department tidak valid, tolak.
      if (!department) {
        throw new BadRequestException('Department tidak valid')
      }
    }

    // Update team.
    return this.prisma.team.update({
      where: { id },
      data: dto,
      include: {
        department: {
          include: {
            branch: true,
          },
        },
      },
    })
  }

  // Ambil semua position.
  async findPositions() {
    // Query semua position.
    return this.prisma.position.findMany({
      orderBy: { name: 'asc' },
    })
  }

  // Buat position baru.
  async createPosition(dto: CreatePositionDto) {
    // Insert position baru.
    return this.prisma.position.create({
      data: {
        code: dto.code,
        name: dto.name,
        level: dto.level,
        isActive: dto.isActive ?? true,
      },
    })
  }

  // Update position.
  async updatePosition(id: string, dto: UpdatePositionDto) {
    // Pastikan position ada.
    const existing = await this.prisma.position.findUnique({
      where: { id },
    })

    // Jika tidak ada, lempar error.
    if (!existing) {
      throw new NotFoundException('Position tidak ditemukan')
    }

    // Update position.
    return this.prisma.position.update({
      where: { id },
      data: dto,
    })
  }
}