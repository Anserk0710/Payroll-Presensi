// Mengimpor ValidationPipe.
import { ValidationPipe } from '@nestjs/common'

// Mengimpor NestFactory.
import { NestFactory } from '@nestjs/core'

// Mengimpor Swagger tools.
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

// Mengimpor cookie parser.
import cookieParser from 'cookie-parser'

// Mengimpor AppModule.
import { AppModule } from './app.module.js'

// Bootstrap aplikasi.
async function bootstrap() {
  // Membuat instance app NestJS.
  const app = await NestFactory.create(AppModule)

  // Prefix global untuk semua endpoint API.
  app.setGlobalPrefix('api')

  // Mengaktifkan cookie parser agar refresh token cookie bisa dibaca.
  app.use(cookieParser())

  // Mengaktifkan CORS untuk web app.
  app.enableCors({
    // Origin web local development.
    origin: [process.env.CORS_ORIGIN ?? 'http://localhost:5173'],
    // Wajib true agar cookie refresh token ikut terkirim.
    credentials: true,
  })

  // ValidationPipe global untuk DTO.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  // Konfigurasi Swagger docs.
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Attendance Payroll API')
    .setDescription('Phase 1 - Auth, RBAC, Policy, and Organization Foundation')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build()

  // Membuat document Swagger.
  const document = SwaggerModule.createDocument(app, swaggerConfig)

  // Menyediakan Swagger UI di /docs.
  SwaggerModule.setup('docs', app, document)

  // Menjalankan server.
  await app.listen(process.env.PORT ?? 3000)
}

// Menjalankan bootstrap.
bootstrap()