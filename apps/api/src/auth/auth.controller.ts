// Mengimpor decorator NestJS yang dibutuhkan.
import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
} from '@nestjs/common'

// Mengimpor Swagger helper.
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

// Mengimpor tipe Request dan Response Express.
import type { Request, Response } from 'express'
import type { AuthenticatedUser } from '../common/types/authenticated-user.js'

// Mengimpor decorator public dan current user.
import { CurrentUser } from '../common/decorators/current-user.decorator.js'
import { Public } from '../common/decorators/public.decorator.js'

// Mengimpor AuthService.
import { AuthService } from './auth.service.js'

// Mengimpor DTO auth.
import { ForgotPasswordDto } from './dto/forgot-password.dto.js'
import { LoginDto } from './dto/login.dto.js'
import { ResetPasswordDto } from './dto/reset-password.dto.js'

// Menandai controller ini sebagai bagian auth.
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  // Menyuntikkan AuthService.
  constructor(private readonly authService: AuthService) {}

  private getRequestUserAgent(req: Request): string | undefined {
    const userAgentHeader = req.headers['user-agent']

    if (typeof userAgentHeader === 'string') {
      return userAgentHeader
    }

    return undefined
  }

  private getRefreshTokenFromCookie(req: Request): string | undefined {
    const cookieName = process.env.AUTH_COOKIE_NAME ?? 'attendance_refresh_token'
    const rawCookieValue: unknown = (
      req as Request & { cookies?: Record<string, unknown> }
    ).cookies?.[cookieName]

    return typeof rawCookieValue === 'string' ? rawCookieValue : undefined
  }

  // Helper untuk memasang refresh token ke cookie httpOnly.
  private setRefreshCookie(
    res: Response,
    refreshToken: string,
    expiresAt: Date,
  ): void {
    // Nama cookie refresh token.
    const cookieName = process.env.AUTH_COOKIE_NAME ?? 'attendance_refresh_token'

    // Menyimpan refresh token di cookie yang tidak bisa diakses JavaScript.
    res.cookie(cookieName, refreshToken, {
      // Mencegah akses cookie dari JavaScript client.
      httpOnly: true,
      // Aman untuk local dev dan umumnya cukup untuk SPA.
      sameSite: 'lax',
      // Secure hanya dinyalakan saat production.
      secure: process.env.NODE_ENV === 'production',
      // Batasi path cookie hanya untuk endpoint auth.
      path: '/api/auth',
      // Max age sesuai expired refresh token.
      maxAge: Math.max(expiresAt.getTime() - Date.now(), 0),
    })
  }

  // Helper untuk menghapus refresh cookie.
  private clearRefreshCookie(res: Response): void {
    // Nama cookie refresh token.
    const cookieName = process.env.AUTH_COOKIE_NAME ?? 'attendance_refresh_token'

    // Menghapus cookie refresh token.
    res.clearCookie(cookieName, {
      // Path harus sama dengan saat set cookie.
      path: '/api/auth',
      // Opsi cookie sebaiknya konsisten dengan saat set cookie.
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
    })
  }

  // Endpoint login public.
  @Public()
  @Post('login')
  async login(
    // DTO body login.
    @Body() dto: LoginDto,
    // Request dipakai untuk membaca IP dan user agent.
    @Req() req: Request,
    // Response passthrough dipakai untuk set cookie.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Menjalankan flow login service.
    const result = await this.authService.login(dto, {
      // IP request user.
      ipAddress: req.ip,
      // User agent browser.
      userAgent: this.getRequestUserAgent(req),
    })

    // Simpan refresh token ke cookie httpOnly.
    this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt)

    // Return access token dan user ke client.
    return {
      success: true,
      message: 'Login berhasil',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    }
  }

  // Endpoint refresh public karena access token bisa sudah expired.
  @Public()
  @Post('refresh')
  async refresh(
    // Request dipakai untuk membaca cookie dan metadata device.
    @Req() req: Request,
    // Response passthrough dipakai untuk update cookie baru.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Ambil refresh token mentah dari cookie.
    const rawRefreshToken = this.getRefreshTokenFromCookie(req)

    // Jalankan flow refresh service.
    const result = await this.authService.refresh(rawRefreshToken, {
      // IP request.
      ipAddress: req.ip,
      // User agent browser.
      userAgent: this.getRequestUserAgent(req),
    })

    // Set refresh token baru ke cookie.
    this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt)

    // Return access token baru dan user.
    return {
      success: true,
      message: 'Refresh token berhasil',
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    }
  }

  // Endpoint logout.
  @Post('logout')
  async logout(
    // Request dipakai untuk membaca cookie.
    @Req() req: Request,
    // Response passthrough dipakai untuk menghapus cookie.
    @Res({ passthrough: true }) res: Response,
  ) {
    // Ambil refresh token mentah dari cookie.
    const rawRefreshToken = this.getRefreshTokenFromCookie(req)

    // Revoke refresh session.
    await this.authService.logout(rawRefreshToken)

    // Hapus cookie dari browser.
    this.clearRefreshCookie(res)

    // Return hasil sukses.
    return {
      success: true,
      message: 'Logout berhasil',
      data: null,
    }
  }

  // Endpoint forgot password public.
  @Public()
  @Post('forgot-password')
  async forgotPassword(
    // DTO email forgot password.
    @Body() dto: ForgotPasswordDto,
  ) {
    // Jalankan service forgot password.
    const result = await this.authService.forgotPassword(dto)

    // Return hasil aman.
    return {
      success: true,
      message: result.message,
      data: {
        // Untuk development only.
        devOnlyResetToken: result.devOnlyResetToken,
      },
    }
  }

  // Endpoint reset password public.
  @Public()
  @Post('reset-password')
  async resetPassword(
    // DTO reset password.
    @Body() dto: ResetPasswordDto,
  ) {
    // Jalankan service reset password.
    const result = await this.authService.resetPassword(dto)

    // Return hasil sukses.
    return {
      success: true,
      message: result.message,
      data: null,
    }
  }

  // Endpoint me untuk membaca auth state saat ini.
  @ApiBearerAuth()
  @Get('me')
  async me(
    // Mengambil ID user dari request.user.
    @CurrentUser('id') userId: AuthenticatedUser['id'],
  ) {
    // Ambil user publik saat ini.
    const user = await this.authService.getMe(userId)

    // Return user yang sedang login.
    return {
      success: true,
      message: 'Current user berhasil diambil',
      data: user,
    }
  }
}
