import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../../common/decorators/current-user.decorator";
import { RequirePermission } from "../../common/decorators/require-permission.decorator";
import { TenantGuard } from "../../common/guards/tenant.guard";
import { AttachmentsService } from "./attachments.service";
import { ConfirmUploadDto, RequestUploadDto } from "./dto";

@ApiTags("attachments")
@ApiBearerAuth()
@UseGuards(TenantGuard)
@Controller({ path: "attachments", version: "1" })
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentsService) {}

  @Get("task/:taskId")
  list(@CurrentUser("workspaceId") workspaceId: string, @Param("taskId") taskId: string) {
    return this.attachments.list(workspaceId, taskId);
  }

  @Post("presign")
  @RequirePermission("attachment:upload")
  @ApiOperation({ summary: "Gera URL assinada para upload direto no storage privado (15 min)" })
  presign(@CurrentUser() user: AuthenticatedUser, @Body() dto: RequestUploadDto) {
    return this.attachments.presign(user.sub, user.workspaceId!, user.role as never, dto);
  }

  @Post("confirm")
  @RequirePermission("attachment:upload")
  @ApiOperation({ summary: "Cria o registro do anexo após o upload concluído" })
  confirm(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RequestUploadDto & ConfirmUploadDto,
  ) {
    return this.attachments.confirm(user.sub, user.workspaceId!, dto);
  }

  @Delete(":id")
  remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.attachments.remove(user.workspaceId!, user.role as never, id);
  }
}
