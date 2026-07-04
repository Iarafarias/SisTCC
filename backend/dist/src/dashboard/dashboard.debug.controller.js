"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardDebugController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const dashboard_service_1 = require("./dashboard.service");
let DashboardDebugController = class DashboardDebugController {
    constructor(dashboardService) {
        this.dashboardService = dashboardService;
    }
    async getCoordinationDebug(startDate, endDate) {
        return this.dashboardService.getCoordinationOverviewDebug(startDate, endDate);
    }
};
exports.DashboardDebugController = DashboardDebugController;
__decorate([
    (0, common_1.Get)("coordination"),
    (0, swagger_1.ApiOperation)({ summary: "(Public) Debug: visao consolidada com dados brutos para investigacao" }),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], DashboardDebugController.prototype, "getCoordinationDebug", null);
exports.DashboardDebugController = DashboardDebugController = __decorate([
    (0, swagger_1.ApiTags)("Debug"),
    (0, common_1.Controller)("debug/dashboard"),
    __metadata("design:paramtypes", [dashboard_service_1.DashboardService])
], DashboardDebugController);
