// Mengimpor validator.
import { IsBoolean, IsOptional, IsString } from 'class-validator'

// DTO create branch.
export class CreateBranchDto {
  // Kode branch.
  @IsString()
  code!: string

  // Nama branch.
  @IsString()
  name!: string

  // Status aktif opsional.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}