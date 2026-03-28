// Mengimpor validator optional dan string.
import { IsOptional, IsString } from 'class-validator'

// DTO update relasi organisasi user.
export class UpdateUserOrganizationDto {
  // Branch ID user.
  @IsOptional()
  @IsString()
  branchId?: string | null

  // Department ID user.
  @IsOptional()
  @IsString()
  departmentId?: string | null

  // Team ID user.
  @IsOptional()
  @IsString()
  teamId?: string | null

  // Position ID user.
  @IsOptional()
  @IsString()
  positionId?: string | null
}