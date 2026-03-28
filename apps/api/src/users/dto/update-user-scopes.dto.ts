// Mengimpor validator.
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

// Mengimpor Type untuk nested validation.
import { Type } from 'class-transformer'

// Enum lokal agar DTO mudah dipahami.
enum ScopeTypeDto {
  SELF = 'SELF',
  TEAM = 'TEAM',
  DEPARTMENT = 'DEPARTMENT',
  BRANCH = 'BRANCH',
  COMPANY = 'COMPANY',
}

// DTO item scope.
class ScopeAssignmentDto {
  // Tipe scope.
  @IsEnum(ScopeTypeDto)
  scopeType!: ScopeTypeDto

  // Branch target opsional.
  @IsOptional()
  @IsString()
  branchId?: string | null

  // Department target opsional.
  @IsOptional()
  @IsString()
  departmentId?: string | null

  // Team target opsional.
  @IsOptional()
  @IsString()
  teamId?: string | null
}

// DTO update scopes user.
export class UpdateUserScopesDto {
  // Seluruh scope assignment baru milik user.
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScopeAssignmentDto)
  scopes!: ScopeAssignmentDto[]
}