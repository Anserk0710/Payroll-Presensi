// Mengimpor Module.
import { Module } from '@nestjs/common'

// Mengimpor controller dan service policy groups.
import { PolicyGroupsController } from './policy-groups.controller.js'
import { PolicyGroupsService } from './policy-groups.service.js'

// Mendefinisikan policy groups module.
@Module({
  controllers: [PolicyGroupsController],
  providers: [PolicyGroupsService],
  exports: [PolicyGroupsService],
})
export class PolicyGroupsModule {}