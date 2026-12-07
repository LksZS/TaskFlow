import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Matches, Max, Min, MinLength } from "class-validator";

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

export class RequestUploadDto {
  @ApiProperty({ example: "contrato-assinado.pdf" })
  @IsString()
  @MinLength(1)
  fileName!: string;

  @ApiProperty({ example: "application/pdf" })
  @Matches(/^[\w.+-]+\/[\w.+-]+$/, { message: "mimeType inválido" })
  mimeType!: string;

  @ApiProperty({ example: 1843200, description: "Tamanho em bytes (máx. 50 MB)" })
  @IsInt()
  @Min(1)
  @Max(MAX_FILE_BYTES)
  sizeBytes!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  taskId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentId?: string;
}

export class ConfirmUploadDto {
  @ApiProperty({ description: "Chave retornada por /attachments/presign" })
  @IsString()
  storageKey!: string;

  @ApiPropertyOptional({ description: "SHA-256 calculado pelo cliente" })
  @IsOptional()
  @IsString()
  checksum?: string;
}
