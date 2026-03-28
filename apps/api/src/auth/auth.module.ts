// Mengimpor Module.
import { Module } from '@nestjs/common'

// Mengimpor ConfigModule dan ConfigService.
import { ConfigModule, ConfigService } from '@nestjs/config'

// Mengimpor JwtModule.
import { JwtModule } from '@nestjs/jwt'

// Mengimpor PassportModule.
import { PassportModule } from '@nestjs/passport'
import type { StringValue } from 'ms'

// Mengimpor AuthController dan AuthService.
import { AuthController } from './auth.controller.js'
import { AuthService } from './auth.service.js'

// Mengimpor JWT strategy.
import { JwtStrategy } from './strategies/jwt.strategy.js'

// Mendefinisikan auth module.
@Module({
  imports: [
    // ConfigModule untuk membaca env.
    ConfigModule,
    // PassportModule untuk strategy JWT.
    PassportModule,
    // JwtModule untuk sign access token.
    JwtModule.registerAsync({
      // Dependency injection ConfigService.
      inject: [ConfigService],
      // Factory config JWT.
      useFactory: (configService: ConfigService) => ({
        // Secret access token.
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
        // Default sign option access token.
        signOptions: {
          expiresIn:
            (configService.get<string>('JWT_ACCESS_EXPIRES_IN') ??
              '15m') as StringValue,
        },
      }),
    }),
  ],
  controllers: [
    // Auth controller.
    AuthController,
  ],
  providers: [
    // Auth service.
    AuthService,
    // JWT strategy.
    JwtStrategy,
  ],
  exports: [
    // Export AuthService bila nanti dibutuhkan module lain.
    AuthService,
  ],
})
export class AuthModule {}
