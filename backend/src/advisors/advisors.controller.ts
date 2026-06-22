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
import { AdvisorsService } from "./advisors.service";
import { CreateAdvisorDto } from "./dto/create-advisor.dto";
import { ListAdvisorsDto } from "./dto/list-advisors.dto";
import { UpdateAdvisorDto } from "./dto/update-advisor.dto";

@ApiTags("Advisors")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("advisors")
export class AdvisorsController {
  constructor(private readonly advisorsService: AdvisorsService) {}

  @Post()
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Criar orientador" })
  create(@Body() createAdvisorDto: CreateAdvisorDto) {
    return this.advisorsService.create(createAdvisorDto);
  }

  @Get()
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Listar orientadores" })
  findAll(@Req() req: { user: Express.User }, @Query() query: ListAdvisorsDto) {
    return this.advisorsService.findAll(req.user, query);
  }

  @Get(":id")
  @Roles(Role.COORDINATION, Role.ADVISOR)
  @ApiOperation({ summary: "Buscar orientador por ID" })
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.advisorsService.findOne(id);
  }

  @Patch(":id")
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Atualizar orientador" })
  update(@Param("id", ParseUUIDPipe) id: string, @Body() updateAdvisorDto: UpdateAdvisorDto) {
    return this.advisorsService.update(id, updateAdvisorDto);
  }

  @Delete(":id")
  @Roles(Role.COORDINATION)
  @ApiOperation({ summary: "Remover orientador" })
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.advisorsService.remove(id);
  }
}
