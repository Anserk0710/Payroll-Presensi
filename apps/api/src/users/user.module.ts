// Mengimpor Module.
import { Module } from '@nestjs/common'

// Mengimpor users controller dan service.
import { UsersController } from './user.controller.js'
import { UsersService } from './users.service.js'

// Mendefinisikan users module.
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
