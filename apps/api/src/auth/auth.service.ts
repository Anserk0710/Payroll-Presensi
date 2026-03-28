// Mengimpor exception yang dibutuhkan.
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'

// Mengimpor JwtService untuk membuat access token.
import { JwtService } from '@nestjs/jwt'
import type { JwtSignOptions } from '@nestjs/jwt'

// Mengimpor fungsi hash dan compare password.
import { compare, hash } from 'bcryptjs'

// Mengimpor helper crypto Node.js.
import { createHash, randomBytes } from 'node:crypto'
import type { StringValue } from 'ms'

// Mengimpor PrismaService.
import { PrismaService } from '../prisma/prisma.service.js'
import { Prisma } from '../generated/prisma/client.js'
import type { PasswordResetToken, RefreshSession, User } from '../generated/prisma/client.js'

// Mengimpor tipe user yang dipasang ke request.
import type { AuthenticatedUser } from '../common/types/authenticated-user.js'

// Mengimpor DTO auth.
import { ForgotPasswordDto } from './dto/forgot-password.dto.js'
import { LoginDto } from './dto/login.dto.js'
import { ResetPasswordDto } from './dto/reset-password.dto.js'

const userWithAccessInclude = {
  userRoles: {
    include: {
      role: {
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  },
  policyGroup: true,
  branch: true,
  department: true,
  team: true,
  position: true,
  scopeAssignments: true,
} as const satisfies Prisma.UserInclude

type UserWithAccess = Prisma.UserGetPayload<{
  include: typeof userWithAccessInclude
}>

type PublicUser = {
  id: string
  email: string
  employeeId: string
  fullName: string
  status: string
  roleCodes: string[]
  permissionCodes: string[]
  policyGroupId: string | null
  policyGroup: {
    id: string
    code: string
    name: string
  } | null
  branch: {
    id: string
    code: string
    name: string
  } | null
  department: {
    id: string
    code: string
    name: string
  } | null
  team: {
    id: string
    code: string
    name: string
  } | null
  position: {
    id: string
    code: string
    name: string
  } | null
  scopes: Array<{
    id: string
    scopeType: string
    branchId: string | null
    departmentId: string | null
    teamId: string | null
  }>
}

type AuthTokens = {
  accessToken: string
  refreshToken: string
  refreshExpiresAt: Date
  user: PublicUser | null
}

type RefreshSessionMeta = {
  userId: string
  ipAddress?: string
  userAgent?: string
}

type AuthRequestMeta = {
  ipAddress?: string
  userAgent?: string
}

// Menandai service ini injectable.
@Injectable()
export class AuthService {
  // Constructor dependency injection.
  constructor(
    // Service Prisma untuk akses database.
    private readonly prisma: PrismaService,
    // Service JWT untuk sign access token.
    private readonly jwtService: JwtService,
  ) {}

  // Helper untuk mengubah token mentah menjadi hash aman.
  private hashText(value: string): string {
    // Menggunakan SHA-256 untuk membuat hash tetap.
    return createHash('sha256').update(value).digest('hex')
  }

  // Helper untuk mengubah user database menjadi object aman untuk frontend.
  private toPublicUser(user: UserWithAccess | null): PublicUser | null {
    // Menjaga agar TS tahu user tidak null.
    if (!user) {
      return null
    }

    // Mengumpulkan role code user.
    const roleCodes = user.userRoles.map((item) => item.role.code)

    // Mengumpulkan permission unik dari semua role.
    const permissionCodes = Array.from(
      new Set(
        user.userRoles.flatMap((item) =>
          item.role.rolePermissions.map((rp) => rp.permission.code),
        ),
      ),
    )

    // Mengembalikan object user aman untuk client.
    return {
      id: user.id,
      email: user.email,
      employeeId: user.employeeId,
      fullName: user.fullName,
      status: user.status,
      roleCodes,
      permissionCodes,
      policyGroupId: user.policyGroupId ?? null,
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
        branchId: scope.branchId ?? null,
        departmentId: scope.departmentId ?? null,
        teamId: scope.teamId ?? null,
      })),
    }
  }

  // Helper untuk mengambil user lengkap dengan akses dan relasi penting.
  private async findUserWithAccess(
    userId: string,
  ): Promise<UserWithAccess | null> {
    const query: Prisma.UserFindUniqueArgs = {
      where: { id: userId },
      include: userWithAccessInclude,
    }

    // Mengambil user dari database lengkap dengan relasi role, permission, policy, dan org.
    const user = await this.prisma.user.findUnique(query)

    return user as UserWithAccess | null
  }

  private async findUserByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    })

    return user
  }

  private async findRefreshSessionByTokenHash(
    tokenHash: string,
  ): Promise<RefreshSession | null> {
    const session = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    })

    return session
  }

  private async findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetToken | null> {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    })

    return resetToken
  }

  // Helper untuk mengubah user database menjadi AuthenticatedUser di request.
  private toAuthenticatedUser(user: UserWithAccess): AuthenticatedUser {
    // Mengumpulkan semua role code user.
    const roleCodes = user.userRoles.map((item) => item.role.code)

    // Mengumpulkan semua permission unik hasil gabungan multi-role.
    const permissionCodes = Array.from(
      new Set(
        user.userRoles.flatMap((item) =>
          item.role.rolePermissions.map((rp) => rp.permission.code),
        ),
      ),
    )

    // Mengembalikan snapshot user untuk request.
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      status: user.status,
      roleCodes,
      permissionCodes,
      policyGroupId: user.policyGroupId ?? null,
      branchId: user.branchId ?? null,
      departmentId: user.departmentId ?? null,
      teamId: user.teamId ?? null,
      scopes: user.scopeAssignments.map((scope) => ({
        scopeType: scope.scopeType,
        branchId: scope.branchId ?? null,
        departmentId: scope.departmentId ?? null,
        teamId: scope.teamId ?? null,
      })),
    }
  }

  // Helper untuk memastikan user boleh login.
  private assertLoginAllowed(status: string): void {
    // Hanya user ACTIVE yang boleh login penuh.
    if (status !== 'ACTIVE') {
      throw new UnauthorizedException('Akun belum aktif untuk login')
    }
  }

  // Helper untuk membuat access token JWT.
  private async issueAccessToken(user: AuthenticatedUser): Promise<string> {
    const signOptions: JwtSignOptions = {
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as StringValue,
    }

    // Sign JWT berisi sub dan email user.
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
      },
      signOptions,
    )
  }

  // Helper untuk membuat refresh session baru.
  private async createRefreshSession(
    meta: RefreshSessionMeta,
  ): Promise<{ refreshToken: string; expiresAt: Date }> {
    // Membuat refresh token mentah acak.
    const rawToken = randomBytes(48).toString('hex')

    // Mengubah token mentah menjadi hash aman.
    const tokenHash = this.hashText(rawToken)

    // Membaca durasi refresh token dalam hari.
    const refreshDays = Number(process.env.AUTH_REFRESH_EXPIRES_DAYS ?? 7)

    // Menghitung waktu expired refresh token.
    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000)

    // Menyimpan sesi refresh ke database.
    await this.prisma.refreshSession.create({
      data: {
        userId: meta.userId,
        tokenHash,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        expiresAt,
      },
    })

    // Mengembalikan token mentah untuk disimpan ke cookie.
    return {
      refreshToken: rawToken,
      expiresAt,
    }
  }

  // Login utama.
  async login(dto: LoginDto, meta: AuthRequestMeta): Promise<AuthTokens> {
    // Mencari user berdasarkan email.
    const user = await this.findUserByEmail(dto.email)

    // Jika user tidak ditemukan, tolak login.
    if (!user) {
      throw new UnauthorizedException('Email atau password salah')
    }

    // Pastikan user status-nya boleh login.
    this.assertLoginAllowed(user.status)

    // Membandingkan password mentah dengan hash di database.
    const isPasswordValid = await compare(dto.password, user.passwordHash)

    // Jika password salah, tolak login.
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah')
    }

    // Update last login time user.
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
      },
    })

    // Ambil ulang user lengkap dengan role dan permission.
    const fullUser = await this.findUserWithAccess(user.id)

    // Jika user lengkap tidak ada, tolak.
    if (!fullUser) {
      throw new UnauthorizedException('User tidak ditemukan')
    }

    // Bangun snapshot user untuk token.
    const authenticatedUser = this.toAuthenticatedUser(fullUser)

    // Buat access token baru.
    const accessToken = await this.issueAccessToken(authenticatedUser)

    // Buat refresh session baru.
    const refreshSession = await this.createRefreshSession({
      userId: user.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    })

    // Return access token, refresh token, dan user publik.
    return {
      accessToken,
      refreshToken: refreshSession.refreshToken,
      refreshExpiresAt: refreshSession.expiresAt,
      user: this.toPublicUser(fullUser),
    }
  }

  // Refresh access token dengan rotation refresh token.
  async refresh(
    rawRefreshToken: string | undefined,
    meta: AuthRequestMeta,
  ): Promise<AuthTokens> {
    // Refresh token wajib ada.
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token tidak ditemukan')
    }

    // Hash token mentah untuk dicocokkan ke database.
    const tokenHash = this.hashText(rawRefreshToken)

    // Cari refresh session aktif.
    const session = await this.findRefreshSessionByTokenHash(tokenHash)

    // Jika sesi tidak ada, tolak.
    if (!session) {
      throw new UnauthorizedException('Refresh session tidak valid')
    }

    // Jika token sudah direvoke, tolak.
    if (session.revokedAt) {
      throw new UnauthorizedException('Refresh session sudah ditutup')
    }

    // Jika token expired, tolak.
    if (session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Refresh session sudah kedaluwarsa')
    }

    // Ambil user lengkap.
    const fullUser = await this.findUserWithAccess(session.userId)

    // Jika user tidak ditemukan, tolak.
    if (!fullUser) {
      throw new UnauthorizedException('User tidak ditemukan')
    }

    // Pastikan user masih boleh login.
    this.assertLoginAllowed(fullUser.status)

    // Revoke sesi lama agar refresh token bersifat rotating.
    await this.prisma.refreshSession.update({
      where: { id: session.id },
      data: {
        revokedAt: new Date(),
      },
    })

    // Buat refresh session baru.
    const newSession = await this.createRefreshSession({
      userId: fullUser.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    })

    // Buat access token baru.
    const accessToken = await this.issueAccessToken(
      this.toAuthenticatedUser(fullUser),
    )

    // Return token baru dan user publik.
    return {
      accessToken,
      refreshToken: newSession.refreshToken,
      refreshExpiresAt: newSession.expiresAt,
      user: this.toPublicUser(fullUser),
    }
  }

  // Logout dengan merevoke refresh session yang dipakai.
  async logout(rawRefreshToken: string | undefined): Promise<void> {
    // Jika cookie tidak ada, anggap logout tetap sukses.
    if (!rawRefreshToken) {
      return
    }

    // Hash token mentah.
    const tokenHash = this.hashText(rawRefreshToken)

    // Cari sesi berdasarkan token hash.
    const session = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    })

    // Jika sesi tidak ditemukan, tidak perlu error.
    if (!session) {
      return
    }

    // Revoke session agar tidak bisa dipakai lagi.
    await this.prisma.refreshSession.update({
      where: { id: session.id },
      data: {
        revokedAt: new Date(),
      },
    })
  }

  // Endpoint forgot password.
  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<{ message: string; devOnlyResetToken?: string }> {
    // Cari user berdasarkan email.
    const user = await this.findUserByEmail(dto.email)

    // Untuk keamanan, jangan bocorkan apakah email ada atau tidak.
    if (!user) {
      return {
        message: 'Jika email terdaftar, instruksi reset password akan dikirim',
      }
    }

    // Buat token reset mentah.
    const rawToken = randomBytes(32).toString('hex')

    // Hash token reset.
    const tokenHash = this.hashText(rawToken)

    // Hitung expired 15 menit dari sekarang.
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    // Simpan token reset ke database.
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    })

    // Return message aman.
    return {
      message: 'Jika email terdaftar, instruksi reset password akan dikirim',
      // Untuk local development, token mentah boleh dikembalikan.
      devOnlyResetToken:
        process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    }
  }

  // Endpoint reset password.
  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    // Hash token reset mentah.
    const tokenHash = this.hashText(dto.token)

    // Cari token reset yang masih valid.
    const resetToken = await this.findPasswordResetTokenByHash(tokenHash)

    // Jika token tidak ada, tolak.
    if (!resetToken) {
      throw new BadRequestException('Token reset password tidak valid')
    }

    // Jika token sudah pernah dipakai, tolak.
    if (resetToken.usedAt) {
      throw new BadRequestException('Token reset password sudah dipakai')
    }

    // Jika token kedaluwarsa, tolak.
    if (resetToken.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Token reset password sudah kedaluwarsa')
    }

    // Hash password baru.
    const newPasswordHash = await hash(dto.password, 10)

    // Update password user dan tandai token sebagai terpakai.
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: {
          passwordHash: newPasswordHash,
        },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: {
          usedAt: new Date(),
        },
      }),
      // Revoke semua refresh session agar user harus login ulang.
      this.prisma.refreshSession.updateMany({
        where: {
          userId: resetToken.userId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      }),
    ])

    // Return hasil sukses.
    return {
      message: 'Password berhasil diubah',
    }
  }

  // Mengambil user saat ini.
  async getMe(userId: string): Promise<PublicUser | null> {
    // Cari user lengkap.
    const fullUser = await this.findUserWithAccess(userId)

    // Jika user tidak ada, lempar error auth.
    if (!fullUser) {
      throw new UnauthorizedException('User tidak ditemukan')
    }

    // Return user publik.
    return this.toPublicUser(fullUser)
  }

  // Dipakai oleh JwtStrategy untuk memvalidasi user access token.
  async validateAccessUser(
    userId: string,
  ): Promise<AuthenticatedUser | null> {
    // Cari user lengkap.
    const fullUser = await this.findUserWithAccess(userId)

    // Jika user tidak ada, return null.
    if (!fullUser) {
      return null
    }

    // Pastikan status user masih valid untuk request terproteksi.
    this.assertLoginAllowed(fullUser.status)

    // Return snapshot user untuk request.
    return this.toAuthenticatedUser(fullUser)
  }
}
