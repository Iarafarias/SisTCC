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
exports.AdvisorsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const advisors_service_1 = require("./advisors.service");
const create_advisor_dto_1 = require("./dto/create-advisor.dto");
const list_advisors_dto_1 = require("./dto/list-advisors.dto");
const update_advisor_dto_1 = require("./dto/update-advisor.dto");
let AdvisorsController = class AdvisorsController {
    constructor(advisorsService) {
        this.advisorsService = advisorsService;
    }
    create(createAdvisorDto) {
        return this.advisorsService.create(createAdvisorDto);
    }
    findAll(req, query) {
        return this.advisorsService.findAll(req.user, query);
    }
    findOne(id) {
        return this.advisorsService.findOne(id);
    }
    update(id, updateAdvisorDto) {
        return this.advisorsService.update(id, updateAdvisorDto);
    }
    remove(id) {
        return this.advisorsService.remove(id);
    }
};
exports.AdvisorsController = AdvisorsController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.Role.COORDINATION),
    (0, swagger_1.ApiOperation)({ summary: "Criar orientador" }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_advisor_dto_1.CreateAdvisorDto]),
    __metadata("design:returntype", void 0)
], AdvisorsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.Role.COORDINATION, client_1.Role.ADVISOR),
    (0, swagger_1.ApiOperation)({ summary: "Listar orientadores" }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, list_advisors_dto_1.ListAdvisorsDto]),
    __metadata("design:returntype", void 0)
], AdvisorsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(":id"),
    (0, roles_decorator_1.Roles)(client_1.Role.COORDINATION, client_1.Role.ADVISOR),
    (0, swagger_1.ApiOperation)({ summary: "Buscar orientador por ID" }),
    __param(0, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdvisorsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(":id"),
    (0, roles_decorator_1.Roles)(client_1.Role.COORDINATION),
    (0, swagger_1.ApiOperation)({ summary: "Atualizar orientador" }),
    __param(0, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_advisor_dto_1.UpdateAdvisorDto]),
    __metadata("design:returntype", void 0)
], AdvisorsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(":id"),
    (0, roles_decorator_1.Roles)(client_1.Role.COORDINATION),
    (0, swagger_1.ApiOperation)({ summary: "Remover orientador" }),
    __param(0, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdvisorsController.prototype, "remove", null);
exports.AdvisorsController = AdvisorsController = __decorate([
    (0, swagger_1.ApiTags)("Advisors"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)("advisors"),
    __metadata("design:paramtypes", [advisors_service_1.AdvisorsService])
], AdvisorsController);
