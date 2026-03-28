// Mengimpor validator.
import { IsBoolean, IsOptional, IsString } from 'class-validator'

// DTO create department.
export class CreateDepartmentDto {
  // Kode department.
  @IsString()
  code!: string

  // Nama department.
  @IsString()
  name!: string

  // Branch induk department.
  @IsString()
  branchId!: string

  // Status aktif opsional.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}