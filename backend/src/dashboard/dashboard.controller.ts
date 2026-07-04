import { Controller, Get, UseGuards, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { DashboardService } from "./dashboard.service";

@ApiTags("Dashboard")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.COORDINATION)
@Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("stats")
  @ApiOperation({ summary: "Estatisticas do dashboard administrativo" })
  getStats() {
    return this.dashboardService.getStats();
  }

  @Get("coordination")
  @ApiOperation({ summary: "Visao consolidada do painel da coordenacao" })
  getCoordinationOverview(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.dashboardService.getCoordinationOverview(startDate, endDate);
  }

  @Get("coordination/debug")
  @ApiOperation({ summary: "Debug: visao consolidada com dados brutos para investigacao" })
  getCoordinationOverviewDebug(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.dashboardService.getCoordinationOverviewDebug(startDate, endDate);
  }
}
