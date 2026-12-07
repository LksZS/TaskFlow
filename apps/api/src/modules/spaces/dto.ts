import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsHexColor, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class CreateSpaceDto {
  @ApiProperty({ example: "Engenharia" })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @ApiPropertyOptional({ example: "eng" })
  @IsOptional()
  @Matches(/^[a-z0-9-]{2,40}$/, { message: "slug deve conter apenas letras minúsculas, números e hífen" })
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(280)
  description?: string;

  @ApiPropertyOptional({ example: "#22c58a" })
  @IsOptional()
  @IsHexColor()
  color?: string;

  @ApiPropertyOptional({ description: "Espaços privados só aparecem para membros autorizados", default: false })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;
}

export class UpdateSpaceDto extends CreateSpaceDto {}
