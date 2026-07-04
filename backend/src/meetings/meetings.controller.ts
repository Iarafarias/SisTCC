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
import { CreateMeetingDto } from "./dto/create-meeting.dto";
import { ListMeetingsDto } from "./dto/list-meetings.dto";
import { UpdateMeetingDto } from "./dto/update-meeting.dto";
import { MeetingsService } from "./meetings.service";

@ApiTags("Meetings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("meetings")
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Post()
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Criar reunião" })
  create(@Body() createMeetingDto: CreateMeetingDto) {
    return this.meetingsService.create(createMeetingDto);
  }

  @Get()
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Listar reuniões" })
  findAll(@Req() req: { user: Express.User }, @Query() query: ListMeetingsDto) {
    return this.meetingsService.findAll(req.user, query);
  }

  @Get(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR, Role.STUDENT)
  @ApiOperation({ summary: "Buscar reunião por ID" })
  findOne(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.meetingsService.findOne(req.user, id);
  }

  @Patch(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Atualizar reunião" })
  update(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string, @Body() updateMeetingDto: UpdateMeetingDto) {
    return this.meetingsService.update(req.user, id, updateMeetingDto);
  }

  @Delete(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Remover reunião" })
  remove(@Req() req: { user: Express.User }, @Param("id", ParseUUIDPipe) id: string) {
    return this.meetingsService.remove(req.user, id);
  }
}
