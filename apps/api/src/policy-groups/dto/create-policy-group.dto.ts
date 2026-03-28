// Mengimpor validator.
import { IsBoolean, IsOptional, IsString } from 'class-validator'

// DTO create policy group.
export class CreatePolicyGroupDto {
  // Kode policy group.
  @IsString()
  code!: string

  // Nama policy group.
  @IsString()
  name!: string

  // Deskripsi opsional.
  @IsOptional()
  @IsString()
  description?: string

  // Status aktif opsional.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}