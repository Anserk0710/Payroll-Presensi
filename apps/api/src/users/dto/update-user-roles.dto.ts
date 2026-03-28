// Mengimpor validator array dan string.
import { ArrayUnique, IsArray, IsString } from 'class-validator'

// DTO assign multi-role ke user.
export class UpdateUserRolesDto {
  // Daftar role ID baru milik user.
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  roleIds!: string[]
}