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
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let TasksService = class TasksService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createTaskDto) {
        return this.prisma.task.create({ data: createTaskDto });
    }
    async findAll(user, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;
        const where = {
            ...(query.advisorId ? { advisorId: query.advisorId } : {}),
            ...(query.studentId ? { studentId: query.studentId } : {}),
            ...(query.status ? { status: query.status } : {}),
            ...(query.search
                ? {
                    OR: [
                        { title: { contains: query.search, mode: "insensitive" } },
                        { description: { contains: query.search, mode: "insensitive" } },
                    ],
                }
                : {}),
            ...(query.dueFrom || query.dueTo
                ? {
                    dueDate: {
                        ...(query.dueFrom ? { gte: query.dueFrom } : {}),
                        ...(query.dueTo ? { lte: query.dueTo } : {}),
                    },
                }
                : {}),
        };
        const sortBy = query.sortBy ?? "dueDate";
        const sortOrder = query.sortOrder ?? "asc";
        const orderBy = { [sortBy]: sortOrder };
        if (user.role === client_1.Role.ADVISOR) {
            const advisor = await this.prisma.advisor.findFirst({ where: { userId: user.userId } });
            if (!advisor) {
                return {
                    data: [],
                    meta: { page, limit, total: 0, totalPages: 0 },
                };
            }
            if (query.advisorId && query.advisorId !== advisor.id) {
                throw new common_1.ForbiddenException("Acesso negado a tarefas de outro orientador");
            }
            where.advisorId = advisor.id;
        }
        if (user.role === client_1.Role.STUDENT) {
            const student = await this.prisma.student.findFirst({ where: { userId: user.userId } });
            if (!student) {
                return {
                    data: [],
                    meta: { page, limit, total: 0, totalPages: 0 },
                };
            }
            if (query.studentId && query.studentId !== student.id) {
                throw new common_1.ForbiddenException("Acesso negado a tarefas de outro aluno");
            }
            where.studentId = student.id;
        }
        const [data, total] = await Promise.all([
            this.prisma.task.findMany({
                where,
                skip,
                take: limit,
                include: { advisor: true, student: true },
                orderBy,
            }),
            this.prisma.task.count({ where }),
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
        const task = await this.prisma.task.findUnique({
            where: { id },
            include: {
                advisor: { select: { id: true, userId: true } },
                student: { select: { id: true, userId: true } },
            },
        });
        if (!task) {
            throw new common_1.NotFoundException("Tarefa não encontrada");
        }
        if (user.role === client_1.Role.ADVISOR) {
            if (task.advisor.userId !== user.userId) {
                throw new common_1.ForbiddenException("Acesso negado a tarefas de outro orientador");
            }
        }
        if (user.role === client_1.Role.STUDENT) {
            if (task.student.userId !== user.userId) {
                throw new common_1.ForbiddenException("Acesso negado a tarefas de outro aluno");
            }
        }
        return task;
    }
    async update(user, id, updateTaskDto) {
        await this.findOne(user, id);
        return this.prisma.task.update({ where: { id }, data: updateTaskDto });
    }
    async remove(user, id) {
        await this.findOne(user, id);
        await this.prisma.task.delete({ where: { id } });
        return { message: "Tarefa removida com sucesso" };
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TasksService);
