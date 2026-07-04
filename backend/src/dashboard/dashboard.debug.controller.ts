import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { DashboardService } from "./dashboard.service";

@ApiTags("Debug")
@Controller("debug/dashboard")
export class DashboardDebugController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("coordination")
  @ApiOperation({ summary: "(Public) Debug: visao consolidada com dados brutos para investigacao" })
  async getCoordinationDebug(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.dashboardService.getCoordinationOverviewDebug(startDate, endDate);
  }
}
