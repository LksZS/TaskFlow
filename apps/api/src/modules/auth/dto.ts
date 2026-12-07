import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsEmail, IsOptional, IsString, Length, MinLength } from "class-validator";

export class SignInDto {
  @ApiProperty({ example: "marina@nexadigital.com.br" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "TaskFlow@2026", minLength: 10 })
  @IsString()
  @MinLength(10, { message: "A senha deve ter ao menos 10 caracteres" })
  password: string;

  @ApiProperty({ required: false, description: "Código TOTP de 6 dígitos quando MFA está habilitado" })
  @IsOptional()
  @IsString()
  @Length(6, 6)
  mfaCode?: string;
}

export class SignUpDto {
  @ApiProperty({ example: "Marina Duarte" })
  @IsString()
  @Length(2, 120)
  name: string;

  @ApiProperty({ example: "marina@nexadigital.com.br" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "TaskFlow@2026" })
  @IsString()
  @MinLength(10)
  password: string;

  @ApiProperty({ example: "Nexa Digital" })
  @IsString()
  @Length(2, 80)
  workspaceName: string;

  @ApiProperty({ description: "Aceite explícito dos Termos e da Política de Privacidade", example: true })
  @IsBoolean()
  acceptedTerms: boolean;

  @ApiProperty({ description: "Consentimento opcional para e-mails de produto", example: false })
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean;
}

export class RefreshDto {
  @ApiProperty({ required: false, description: "Refresh token (ou cookie httpOnly tf_refresh)" })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
