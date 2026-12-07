import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { configuration } from "./infrastructure/config/configuration";
import { DatabaseModule } from "./infrastructure/database/database.module";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { CacheModule } from "./infrastructure/cache/cache.module";
import { RealtimeModule } from "./infrastructure/realtime/realtime.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { WorkspacesModule } from "./modules/workspaces/workspaces.module";
import { TasksModule } from "./modules/tasks/tasks.module";
import { ProjectsModule } from "./modules/projects/projects.module";
import { PrivacyModule } from "./modules/privacy/privacy.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { HealthModule } from "./modules/health/health.module";
import { AuditModule } from "./modules/privacy/audit/audit.module";
import { SpacesModule } from "./modules/spaces/spaces.module";
import { FoldersModule } from "./modules/folders/folders.module";
import { ListsModule } from "./modules/lists/lists.module";
import { MembersModule } from "./modules/members/members.module";
import { CommentsModule } from "./modules/comments/comments.module";
import { AttachmentsModule } from "./modules/attachments/attachments.module";
import { ActivityModule } from "./modules/activity/activity.module";
import { PermissionsModule } from "./modules/permissions/permissions.module";
import { RealtimeApiModule } from "./modules/realtime/realtime.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration], envFilePath: [".env", "../../.env"] }),
    ThrottlerModule.forRoot([{ name: "default", ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    CacheModule,
    MessagingModule,
    RealtimeModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    MembersModule,
    PermissionsModule,
    SpacesModule,
    FoldersModule,
    ProjectsModule,
    ListsModule,
    TasksModule,
    CommentsModule,
    AttachmentsModule,
    NotificationsModule,
    ActivityModule,
    RealtimeApiModule,
    ReportsModule,
    AuditModule,
    PrivacyModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
