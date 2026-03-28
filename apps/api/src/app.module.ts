// Mengimpor Module.
import { Module } from '@nestjs/common'

// Mengimpor APP_GUARD untuk global guard.
import { APP_GUARD } from '@nestjs/core'

// Mengimpor ConfigModule.
import { ConfigModule } from '@nestjs/config'

// Mengimpor PrismaModule.
import { PrismaModule } from './prisma/prisma.module.js'
import { AppController } from './app.controller.js'
import { AppService } from './app.service.js'

// Mengimpor common guards.
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js'
import { PermissionsGuard } from './common/guards/permissions.guard.js'
import { RolesGuard } from './common/guards/roles.guard.js'

// Mengimpor module aplikasi.
import { AuthModule } from './auth/auth.module.js'
import { OrganizationModule } from './organization/organization.module.js'
import { PolicyGroupsModule } from './policy-groups/policy-groups.module.js'
import { RolesModule } from './roles/roles.module.js'
import { UsersModule } from './users/users.module.js'
import { HealthController } from './health.controller.js'

// Mendefinisikan app module utama.
@Module({
  imports: [
    // Membaca env dan menjadikannya global.
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Prisma module global.
    PrismaModule,
    // Auth module.
    AuthModule,
    // Roles module.
    RolesModule,
    // Users module.
    UsersModule,
    // Policy groups module.
    PolicyGroupsModule,
    // Organization module.
    OrganizationModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    // Semua route default-nya butuh JWT kecuali ditandai @Public().
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Setelah lolos JWT, cek role jika route memintanya.
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // Setelah lolos role, cek permission jika route memintanya.
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
})
export class AppModule {}
