import { IsOptional, IsString } from 'class-validator';

export class UpdateUserPolicyDto {
    @IsOptional()
    @IsString()
    policyGroupId?: string | null
}