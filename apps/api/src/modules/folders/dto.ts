import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsHexColor, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateFolderDto {
  @ApiProperty({ description: "Espaço que contém a pasta" })
  @IsString()
  spaceId!: string;

  @ApiProperty({ example: "Squad Checkout" })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsHexColor()
  color?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
