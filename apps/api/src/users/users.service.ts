// Mengimpor exception yang diperlukan.
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'

// Mengimpor PrismaService.
import { PrismaService } from '../prisma/prisma.service.js'

// Mengimpor DTO users.
import { UpdateUserOrganizationDto } from './dto/update-user-organization.dto.js'
import { UpdateUserPolicyDto } from './dto/update-user-policy.dto.js'
import { UpdateUserRolesDto } from './dto/update-user-roles.dto.js'
import { UpdateUserScopesDto } from './dto/update-user-scopes.dto.js'

// Menandai service ini injectable.
@Injectable()
export class UsersService {
  // Menyuntikkan PrismaService.
  constructor(private prisma: PrismaService) {}

  // Helper untuk mengambil user detail yang rapi untuk UI.
  private async findUserSummary(userId: string) {
    // Query user lengkap untuk halaman management.
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        policyGroup: true,
        branch: true,
        department: true,
        team: true,
        position: true,
        scopeAssignments: true,
      },
    })
  }

  // Mengambil semua user.
  async findAll() {
    // Query semua user untuk user management.
    const users = await this.prisma.user.findMany({
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        policyGroup: true,
        branch: true,
        department: true,
        team: true,
        position: true,
        scopeAssignments: true,
      },
      orderBy: {
        fullName: 'asc',
      },
    })

    // Mapping data agar frontend lebih mudah.
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      employeeId: user.employeeId,
      fullName: user.fullName,
      status: user.status,
      roles: user.userRoles.map((item) => ({
        id: item.role.id,
        code: item.role.code,
        name: item.role.name,
      })),
      policyGroup: user.policyGroup
        ? {
            id: user.policyGroup.id,
            code: user.policyGroup.code,
            name: user.policyGroup.name,
          }
        : null,
      branch: user.branch
        ? {
            id: user.branch.id,
            code: user.branch.code,
            name: user.branch.name,
          }
        : null,
      department: user.department
        ? {
            id: user.department.id,
            code: user.department.code,
            name: user.department.name,
          }
        : null,
      team: user.team
        ? {
            id: user.team.id,
            code: user.team.code,
            name: user.team.name,
          }
        : null,
      position: user.position
        ? {
            id: user.position.id,
            code: user.position.code,
            name: user.position.name,
          }
        : null,
      scopes: user.scopeAssignments.map((scope) => ({
        id: scope.id,
        scopeType: scope.scopeType,
        branchId: scope.branchId,
        departmentId: scope.departmentId,
        teamId: scope.teamId,
      })),
    }))
  }

  // Assign multi-role ke user.
  async updateRoles(userId: string, dto: UpdateUserRolesDto) {
    // Pastikan user ada.
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    })

    // Jika user tidak ada, lempar error.
    if (!existingUser) {
      throw new NotFoundException('User tidak ditemukan')
    }

    // Ambil semua role yang diminta.
    const roles = await this.prisma.role.findMany({
      where: {
        id: {
          in: dto.roleIds,
        },
      },
    })

    // Jika jumlah role valid tidak sama dengan input, ada role tidak valid.
    if (roles.length !== dto.roleIds.length) {
      throw new BadRequestException('Ada role yang tidak valid')
    }

    // Hapus semua role lama lalu buat role baru.
    await this.prisma.$transaction([
      this.prisma.userRole.deleteMany({
        where: {
          userId,
        },
      }),
      this.prisma.userRole.createMany({
        data: dto.roleIds.map((roleId) => ({
          userId,
          roleId,
        })),
      }),
    ])

    // Ambil ulang user ringkasan.
    const updatedUser = await this.findUserSummary(userId)

    // Return user yang sudah diupdate.
    return updatedUser
  }

  // Assign policy group ke user.
  async updatePolicy(userId: string, dto: UpdateUserPolicyDto) {
    // Jika ada policyGroupId, pastikan policy group-nya valid.
    if (dto.policyGroupId) {
      const policyGroup = await this.prisma.policyGroup.findUnique({
        where: { id: dto.policyGroupId },
      })

      // Jika policy group tidak ada, tolak.
      if (!policyGroup) {
        throw new BadRequestException('Policy group tidak valid')
      }
    }

    // Update user dengan policy group baru.
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        policyGroupId: dto.policyGroupId ?? null,
      },
    })

    // Ambil ulang user ringkasan.
    return this.findUserSummary(userId)
  }

  // Helper untuk validasi hirarki branch -> department -> team.
  private async validateOrganizationChain(dto: UpdateUserOrganizationDto) {
    // Jika hanya position yang diupdate, tidak perlu validasi hirarki org.
    if (!dto.branchId && !dto.departmentId && !dto.teamId) {
      return
    }

    // Ambil department jika ada.
    const department = dto.departmentId
      ? await this.prisma.department.findUnique({
          where: { id: dto.departmentId },
        })
      : null

    // Ambil team jika ada.
    const team = dto.teamId
      ? await this.prisma.team.findUnique({
          where: { id: dto.teamId },
          include: {
            department: true,
          },
        })
      : null

    // Jika department diminta tapi tidak valid, tolak.
    if (dto.departmentId && !department) {
      throw new BadRequestException('Department tidak valid')
    }

    // Jika team diminta tapi tidak valid, tolak.
    if (dto.teamId && !team) {
      throw new BadRequestException('Team tidak valid')
    }

    // Jika branch dan department sama-sama dikirim, pastikan department milik branch itu.
    if (dto.branchId && department && department.branchId !== dto.branchId) {
      throw new BadRequestException(
        'Department tidak berada di branch yang dipilih',
      )
    }

    // Jika department dan team sama-sama dikirim, pastikan team milik department itu.
    if (dto.departmentId && team && team.departmentId !== dto.departmentId) {
      throw new BadRequestException(
        'Team tidak berada di department yang dipilih',
      )
    }
  }

  // Update organisasi user.
  async updateOrganization(userId: string, dto: UpdateUserOrganizationDto) {
    // Validasi hubungan branch, department, team.
    await this.validateOrganizationChain(dto)

    // Jika position dikirim, pastikan position valid.
    if (dto.positionId) {
      const position = await this.prisma.position.findUnique({
        where: { id: dto.positionId },
      })

      // Jika position tidak ada, tolak.
      if (!position) {
        throw new BadRequestException('Position tidak valid')
      }
    }

    // Update organisasi user.
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        branchId: dto.branchId ?? null,
        departmentId: dto.departmentId ?? null,
        teamId: dto.teamId ?? null,
        positionId: dto.positionId ?? null,
      },
    })

    // Return ringkasan user terbaru.
    return this.findUserSummary(userId)
  }

  // Update scope access user.
  async updateScopes(userId: string, dto: UpdateUserScopesDto) {
    // Pastikan user valid dulu.
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    })

    // Jika user tidak ada, tolak.
    if (!user) {
      throw new NotFoundException('User tidak ditemukan')
    }

    // Ganti seluruh scope assignment lama dengan daftar baru.
    await this.prisma.$transaction([
      this.prisma.userScopeAssignment.deleteMany({
        where: { userId },
      }),
      this.prisma.userScopeAssignment.createMany({
        data: dto.scopes.map((scope) => ({
          userId,
          scopeType: scope.scopeType,
          branchId: scope.branchId ?? null,
          departmentId: scope.departmentId ?? null,
          teamId: scope.teamId ?? null,
        })),
      }),
    ])

    // Return user terbaru.
    return this.findUserSummary(userId)
  }
}