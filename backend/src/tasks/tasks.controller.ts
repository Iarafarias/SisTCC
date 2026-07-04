import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CreateTaskDto } from "./dto/create-task.dto";
import { ListTasksDto } from "./dto/list-tasks.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@ApiTags("Tasks")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Criar tarefa" })
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Listar tarefas" })
  findAll(@Req() req: { user: Express.User }, @Query() query: ListTasksDto) {
    return this.tasksService.findAll(req.user, query);
  }

  @Get(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Buscar tarefa por ID" })
  findOne(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.tasksService.findOne(req.user, id);
  }

  @Patch(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Atualizar tarefa" })
  update(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(req.user, id, updateTaskDto);
  }

  @Delete(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Remover tarefa" })
  remove(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.tasksService.remove(req.user, id);
  }
}
