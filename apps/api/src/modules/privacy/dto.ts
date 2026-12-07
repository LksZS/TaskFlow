import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsDateString, IsEnum, IsIn, IsInt, IsOptional, IsString, Length, Min } from "class-validator";
import { DATA_SUBJECT_RIGHTS } from "@taskflow/shared";

const RIGHT_KEYS = DATA_SUBJECT_RIGHTS.map((r) => r.key) as [string, ...string[]];

export class CreatePrivacyRequestDto {
  @ApiProperty({ enum: RIGHT_KEYS, example: "EXPORT" })
  @IsIn(RIGHT_KEYS)
  right: string;

  @ApiProperty({ example: "Solicito uma cópia dos meus comentários e arquivos." })
  @IsString()
  @Length(10, 2000)
  details: string;

  @ApiPropertyOptional({ enum: ["ACCOUNT", "WORKSPACE"], default: "ACCOUNT" })
  @IsOptional()
  @IsIn(["ACCOUNT", "WORKSPACE"])
  scope?: "ACCOUNT" | "WORKSPACE";
}

export class UpdatePrivacyRequestDto {
  @ApiProperty({ enum: ["RECEIVED", "IDENTITY_CHECK", "IN_PROGRESS", "AWAITING_USER", "COMPLETED", "REJECTED"] })
  @IsIn(["RECEIVED", "IDENTITY_CHECK", "IN_PROGRESS", "AWAITING_USER", "COMPLETED", "REJECTED"])
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolution?: string;
}

export class CreateConsentDto {
  @ApiProperty({ example: "product_emails" })
  @IsString()
  purpose: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  granted: boolean;

  @ApiProperty({ example: "v3.2" })
  @IsString()
  version: string;

  @ApiPropertyOptional({ enum: ["CONSENT", "CONTRACT", "LEGITIMATE_INTEREST", "LEGAL_OBLIGATION", "SECURITY"] })
  @IsOptional()
  @IsString()
  legalBasis?: string;
}

export class CreateRetentionPolicyDto {
  @ApiProperty({ example: "audit_logs" })
  @IsString()
  dataCategory: string;

  @ApiProperty({ example: 180 })
  @IsInt()
  @Min(1)
  retentionDays: number;

  @ApiProperty({ enum: ["DELETE", "ANONYMIZE", "ARCHIVE"] })
  @IsIn(["DELETE", "ANONYMIZE", "ARCHIVE"])
  action: string;

  @ApiProperty({ example: "Segurança (art. 7º, VIII)" })
  @IsString()
  legalBasis: string;
}

export class CreateIncidentDto {
  @ApiProperty({ example: "Acesso indevido a logs de staging" })
  @IsString()
  @Length(3, 200)
  title: string;

  @ApiProperty()
  @IsString()
  @Length(10, 5000)
  description: string;

  @ApiProperty({ enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] })
  @IsIn(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
  severity: string;

  @ApiProperty()
  @IsDateString()
  occurredAt: string;

  @ApiProperty()
  @IsDateString()
  detectedAt: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  affectedDataCategories?: string[];

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsInt()
  @Min(0)
  affectedSubjectCount?: number;
}
