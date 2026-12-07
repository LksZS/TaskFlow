import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsDateString, IsEnum, IsInt, IsOptional, IsString, Length, Min } from "class-validator";

export enum TaskStatusDto {
  backlog = "backlog",
  todo = "todo",
  in_progress = "in_progress",
  review = "review",
  done = "done",
}

export enum TaskPriorityDto {
  urgent = "urgent",
  high = "high",
  medium = "medium",
  low = "low",
  none = "none",
}

export class CreateTaskDto {
  @ApiProperty({ example: "Implementar SSO com Entra ID" })
  @IsString()
  @Length(2, 180)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsString()
  projectId: string;

  @ApiProperty()
  @IsString()
  listId: string;

  @ApiPropertyOptional({ enum: TaskStatusDto, default: TaskStatusDto.todo })
  @IsOptional()
  @IsEnum(TaskStatusDto)
  status?: TaskStatusDto;

  @ApiPropertyOptional({ enum: TaskPriorityDto, default: TaskPriorityDto.none })
  @IsOptional()
  @IsEnum(TaskPriorityDto)
  priority?: TaskPriorityDto;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assigneeIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  estimateMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string;
}

export class UpdateTaskDto extends CreateTaskDto {
  @ApiPropertyOptional({ description: "Versão para controle de concorrência otimista" })
  @IsOptional()
  @IsInt()
  version?: number;
}
