import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsIn, IsOptional, IsString } from "class-validator";
import { WORKSPACE_ROLES, type WorkspaceRole } from "@taskflow/shared";

export class InviteMemberDto {
  @ApiProperty({ example: "novo@empresa.com.br" })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ enum: WORKSPACE_ROLES, default: "MEMBER" })
  @IsOptional()
  @IsIn(WORKSPACE_ROLES as unknown as string[])
  role?: WorkspaceRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;
}

export class UpdateMemberDto {
  @ApiProperty({ enum: WORKSPACE_ROLES })
  @IsIn(WORKSPACE_ROLES as unknown as string[])
  role!: WorkspaceRole;
}
