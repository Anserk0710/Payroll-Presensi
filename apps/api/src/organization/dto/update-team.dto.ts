// Mengimpor PartialType.
import { PartialType } from '@nestjs/swagger'

// Mengimpor DTO create team.
import { CreateTeamDto } from './create-team.dto.js'

// DTO update team.
export class UpdateTeamDto extends PartialType(CreateTeamDto) {}