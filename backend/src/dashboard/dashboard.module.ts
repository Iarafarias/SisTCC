import { Module } from "@nestjs/common";
import { DashboardController } from "./dashboard.controller";
import { DashboardService } from "./dashboard.service";
import { DashboardDebugController } from "./dashboard.debug.controller";

@Module({
  controllers: [DashboardController, DashboardDebugController],
  providers: [DashboardService],
})
export class DashboardModule {}
