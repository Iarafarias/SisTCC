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
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let StudentsService = class StudentsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createStudentDto) {
        return this.prisma.student.create({ data: createStudentDto });
    }
    async findAll(user, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.advisorId ? { advisorId: query.advisorId } : {}),
            ...(query.search
                ? {
                    OR: [
                        { registrationNumber: { contains: query.search, mode: "insensitive" } },
                        { tccTitle: { contains: query.search, mode: "insensitive" } },
                        { user: { name: { contains: query.search, mode: "insensitive" } } },
                    ],
                }
                : {}),
        };
        const sortBy = query.sortBy ?? "createdAt";
        const sortOrder = query.sortOrder ?? "desc";
        const orderBy = { [sortBy]: sortOrder };
        if (user.role === client_1.Role.STUDENT) {
            const student = await this.prisma.student.findFirst({ where: { userId: user.userId } });
            if (!student) {
                return {
                    data: [],
                    meta: { page, limit, total: 0, totalPages: 0 },
                };
            }
            if (query.advisorId) {
                throw new common_1.ForbiddenException("Acesso negado a filtros de orientador para aluno");
            }
            where.id = student.id;
        }
        if (user.role === client_1.Role.ADVISOR) {
            const advisor = await this.prisma.advisor.findFirst({ where: { userId: user.userId } });
            if (!advisor) {
                return {
                    data: [],
                    meta: { page, limit, total: 0, totalPages: 0 },
                };
            }
            if (query.advisorId && query.advisorId !== advisor.id) {
                throw new common_1.ForbiddenException("Acesso negado a alunos de outro orientador");
            }
            where.advisorId = advisor.id;
        }
        const [data, total] = await Promise.all([
            this.prisma.student.findMany({
                where,
                skip,
                take: limit,
                include: { user: true, advisor: { include: { user: true } } },
                orderBy,
            }),
            this.prisma.student.count({ where }),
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
    async findOne(user, id) {
        const student = await this.prisma.student.findUnique({
            where: { id },
            include: {
                user: true,
                advisor: { include: { user: true } },
            },
        });
        if (!student) {
            throw new common_1.NotFoundException("Aluno não encontrado");
        }
        if (user.role === client_1.Role.ADVISOR) {
            if (student.advisor.userId !== user.userId) {
                throw new common_1.ForbiddenException("Acesso negado a aluno de outro orientador");
            }
        }
        if (user.role === client_1.Role.STUDENT) {
            if (student.userId !== user.userId) {
                throw new common_1.ForbiddenException("Acesso negado a dados de outro aluno");
            }
        }
        return student;
    }
    async update(user, id, updateStudentDto) {
        await this.findOne(user, id);
        return this.prisma.student.update({ where: { id }, data: updateStudentDto });
    }
    async remove(user, id) {
        await this.findOne(user, id);
        await this.prisma.student.delete({ where: { id } });
        return { message: "Aluno removido com sucesso" };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudentsService);
