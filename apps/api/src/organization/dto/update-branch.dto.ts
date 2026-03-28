// Mengimpor PartialType.
import { PartialType } from '@nestjs/swagger'

// Mengimpor DTO create branch.
import { CreateBranchDto } from './create-branch.dto.js'

// DTO update branch.
export class UpdateBranchDto extends PartialType(CreateBranchDto) {}