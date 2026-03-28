// Mengimpor Module.
import { Module } from '@nestjs/common'

// Mengimpor controller dan service organization.
import { OrganizationController } from './organization.controller.js'
import { OrganizationService } from './organization.service.js'

// Mendefinisikan organization module.
@Module({
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}