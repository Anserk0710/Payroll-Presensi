// Mengimpor validator.
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator'

// DTO create position.
export class CreatePositionDto {
  // Kode position.
  @IsString()
  code!: string

  // Nama position.
  @IsString()
  name!: string

  // Level opsional.
  @IsOptional()
  @IsInt()
  level?: number

  // Status aktif opsional.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}