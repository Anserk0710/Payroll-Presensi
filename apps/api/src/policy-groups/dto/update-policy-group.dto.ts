// Mengimpor PartialType untuk DTO update.
import { PartialType } from '@nestjs/swagger'

// Mengimpor DTO create policy group.
import { CreatePolicyGroupDto } from './create-policy-group.dto.js'

// DTO update policy group.
export class UpdatePolicyGroupDto extends PartialType(CreatePolicyGroupDto) {}