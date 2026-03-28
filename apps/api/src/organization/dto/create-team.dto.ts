// Mengimpor validator.
import { IsBoolean, IsOptional, IsString } from 'class-validator'

// DTO create team.
export class CreateTeamDto {
  // Kode team.
  @IsString()
  code!: string

  // Nama team.
  @IsString()
  name!: string

  // Department induk team.
  @IsString()
  departmentId!: string

  // Status aktif opsional.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}