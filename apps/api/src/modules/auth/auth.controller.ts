import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { RefreshDto, SignInDto, SignUpDto } from "./dto";

@ApiTags("auth")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post("register")
  @ApiOperation({ summary: "Cria conta e workspace inicial (consentimento registrado)" })
  async register(@Body() dto: SignUpDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "Autentica com e-mail/senha e, se exigido, código TOTP" })
  async login(@Body() dto: SignInDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto, {
      ip: req.ip ?? "0.0.0.0",
      userAgent: req.headers["user-agent"] ?? "unknown",
    });

    res.cookie("tf_access", result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("tf_refresh", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return result;
  }

  @Public()
  @Post("refresh")
  @HttpCode(200)
  @ApiOperation({ summary: "Rotaciona o refresh token (detecção de reuso revoga a família)" })
  async refresh(@Body() dto: RefreshDto, @Req() req: Request) {
    const token =
      dto.refreshToken ?? (req as Request & { cookies?: Record<string, string> }).cookies?.tf_refresh ?? "";
    return this.auth.refresh(token, req.ip ?? "0.0.0.0");
  }

  @ApiBearerAuth()
  @UseGuards(TenantGuard)
  @Post("logout")
  @HttpCode(204)
  @ApiOperation({ summary: "Revoga a sessão atual" })
  async logout(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(user.sessionId);
    res.clearCookie("tf_access");
    res.clearCookie("tf_refresh", { path: "/api/v1/auth" });
  }

  @ApiBearerAuth()
  @Get("me")
  @ApiOperation({ summary: "Perfil, workspaces e permissões efetivas" })
  async me(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.me(user.sub);
  }
}
