// Mengimpor PartialType.
import { PartialType } from '@nestjs/swagger'

// Mengimpor DTO create department.
import { CreateDepartmentDto } from './create-department.dto.js'

// DTO update department.
export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {}