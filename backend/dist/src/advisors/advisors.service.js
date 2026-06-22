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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvisorsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let AdvisorsService = class AdvisorsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createAdvisorDto) {
        return this.prisma.advisor.create({ data: createAdvisorDto });
    }
    async findAll(user, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(query.userId ? { userId: query.userId } : {}),
            ...(query.search
                ? {
                    OR: [
                        { expertiseArea: { contains: query.search, mode: "insensitive" } },
                        { user: { name: { contains: query.search, mode: "insensitive" } } },
                        { user: { email: { contains: query.search, mode: "insensitive" } } },
                    ],
                }
                : {}),
        };
        if (user.role === client_1.Role.ADVISOR) {
            where.userId = user.userId;
        }
        const sortBy = query.sortBy ?? "createdAt";
        const sortOrder = query.sortOrder ?? "desc";
        const orderBy = { [sortBy]: sortOrder };
        const [data, total] = await Promise.all([
            this.prisma.advisor.findMany({
                where,
                skip,
                take: limit,
                include: { user: true, students: true },
                orderBy,
            }),
            this.prisma.advisor.count({ where }),
        ]);
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const advisor = await this.prisma.advisor.findUnique({
            where: { id },
            include: { user: true, students: true },
        });
        if (!advisor) {
            throw new common_1.NotFoundException("Orientador não encontrado");
        }
        return advisor;
    }
    async update(id, updateAdvisorDto) {
        await this.findOne(id);
        return this.prisma.advisor.update({ where: { id }, data: updateAdvisorDto });
    }
    async remove(id) {
        await this.findOne(id);
        await this.prisma.advisor.delete({ where: { id } });
        return { message: "Orientador removido com sucesso" };
    }
};
exports.AdvisorsService = AdvisorsService;
exports.AdvisorsService = AdvisorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdvisorsService);
