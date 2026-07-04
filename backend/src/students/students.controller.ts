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
import { CreateStudentDto } from "./dto/create-student.dto";
import { ListStudentsDto } from "./dto/list-students.dto";
import { UpdateStudentDto } from "./dto/update-student.dto";
import { StudentsService } from "./students.service";

@ApiTags("Students")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("students")
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Criar aluno" })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Listar alunos" })
  findAll(@Req() req: { user: Express.User }, @Query() query: ListStudentsDto) {
    return this.studentsService.findAll(req.user, query);
  }

  @Get(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Buscar aluno por ID" })
  findOne(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.studentsService.findOne(req.user, id);
  }

  @Patch(":id")
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Atualizar aluno" })
  update(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(req.user, id, updateStudentDto);
  }

  @Delete(":id")
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Remover aluno" })
  remove(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.studentsService.remove(req.user, id);
  }
}
