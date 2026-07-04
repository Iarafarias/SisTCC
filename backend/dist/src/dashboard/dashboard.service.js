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
var DashboardService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const client_1 = require("@prisma/client");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = DashboardService_1 = class DashboardService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(DashboardService_1.name);
    }
    async getStats() {
        const [students, advisors, meetings, tasks, tasksByStatus] = await Promise.all([
            this.prisma.student.count(),
            this.prisma.advisor.count(),
            this.prisma.meeting.count(),
            this.prisma.task.count(),
            this.prisma.task.groupBy({ by: ["status"], _count: true }),
        ]);
        return {
            students,
            advisors,
            meetings,
            tasks,
            tasksByStatus,
        };
    }
    async getCoordinationOverview(startDate, endDate) {
        const meetingDateFilter = {};
        const taskDateFilter = {};
        if (startDate) {
            const s = new Date(startDate);
            meetingDateFilter.gte = s;
            taskDateFilter.gte = s;
        }
        if (endDate) {
            const e = new Date(endDate);
            meetingDateFilter.lte = e;
            taskDateFilter.lte = e;
        }
        const [students, advisors, meetings, tasks, meetingsAll, tasksAll, advisorRows, meetingsByAdvisorAndStatus, tasksByAdvisorAndStatus] = await Promise.all([
            this.prisma.student.count(),
            this.prisma.advisor.count(),
            this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}), status: client_1.MeetingStatus.SCHEDULED } }),
            this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}), status: client_1.TaskStatus.PENDING } }),
            this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) } }),
            this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) } }),
            this.prisma.advisor.findMany({
                include: {
                    user: true,
                    _count: {
                        select: {
                            students: true,
                        },
                    },
                },
            }),
            this.prisma.meeting.groupBy({
                by: ["advisorId", "status"],
                where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) },
                _count: { _all: true },
            }),
            this.prisma.task.groupBy({
                by: ["advisorId", "status"],
                where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) },
                _count: { _all: true },
            }),
        ]);
        const meetingsMap = new Map();
        for (const entry of meetingsByAdvisorAndStatus) {
            const aid = entry.advisorId;
            const status = String(entry.status);
            if (!meetingsMap.has(aid))
                meetingsMap.set(aid, new Map());
            const inner = meetingsMap.get(aid);
            inner.set(status, entry._count._all ?? 0);
        }
        const tasksMap = new Map();
        for (const entry of tasksByAdvisorAndStatus) {
            const aid = entry.advisorId;
            const status = String(entry.status);
            if (!tasksMap.has(aid))
                tasksMap.set(aid, new Map());
            const inner = tasksMap.get(aid);
            inner.set(status, entry._count._all ?? 0);
        }
        const meetingsSum = meetingsByAdvisorAndStatus.reduce((acc, e) => acc + (e._count?._all ?? 0), 0);
        const tasksSum = tasksByAdvisorAndStatus.reduce((acc, e) => acc + (e._count?._all ?? 0), 0);
        if (typeof meetingsAll !== "undefined" && meetingsAll !== meetingsSum) {
            this.logger.warn(`Mismatch in meetings totals for period ${startDate ?? "-"} / ${endDate ?? "-"}: meetingsAll=${meetingsAll} vs sum(groupBy)=${meetingsSum}`);
        }
        if (typeof tasksAll !== "undefined" && tasksAll !== tasksSum) {
            this.logger.warn(`Mismatch in tasks totals for period ${startDate ?? "-"} / ${endDate ?? "-"}: tasksAll=${tasksAll} vs sum(groupBy)=${tasksSum}`);
        }
        const advisorsList = advisorRows
            .map((advisor) => ({
            id: advisor.id,
            name: advisor.user.name,
            email: advisor.user.email,
            studentsCount: advisor._count.students,
            meetingsCount: meetingsMap.get(advisor.id)?.get(String(client_1.MeetingStatus.SCHEDULED)) ?? 0,
            tasksCount: tasksMap.get(advisor.id)?.get(String(client_1.TaskStatus.PENDING)) ?? 0,
            meetingsByStatus: Object.fromEntries(meetingsMap.get(advisor.id) ?? new Map()),
            tasksByStatus: Object.fromEntries(tasksMap.get(advisor.id) ?? new Map()),
        }))
            .sort((a, b) => {
            if (b.studentsCount !== a.studentsCount) {
                return b.studentsCount - a.studentsCount;
            }
            return a.name.localeCompare(b.name);
        });
        return {
            summary: {
                advisors,
                students,
                meetings,
                tasks,
                meetingsAll,
                tasksAll,
            },
            advisors: advisorsList,
            studentsByAdvisor: advisorsList.map((advisor) => ({
                id: advisor.id,
                name: advisor.name,
                count: advisor.studentsCount,
            })),
        };
    }
    async getCoordinationOverviewDebug(startDate, endDate) {
        const meetingDateFilter = {};
        const taskDateFilter = {};
        if (startDate) {
            const s = new Date(startDate);
            meetingDateFilter.gte = s;
            taskDateFilter.gte = s;
        }
        if (endDate) {
            const e = new Date(endDate);
            meetingDateFilter.lte = e;
            taskDateFilter.lte = e;
        }
        const [meetingsAll, tasksAll, meetingsByAdvisorAndStatus, tasksByAdvisorAndStatus] = await Promise.all([
            this.prisma.meeting.count({ where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) } }),
            this.prisma.task.count({ where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) } }),
            this.prisma.meeting.groupBy({
                by: ["advisorId", "status"],
                where: { ...(Object.keys(meetingDateFilter).length ? { startsAt: meetingDateFilter } : {}) },
                _count: { _all: true },
            }),
            this.prisma.task.groupBy({
                by: ["advisorId", "status"],
                where: { ...(Object.keys(taskDateFilter).length ? { dueDate: taskDateFilter } : {}) },
                _count: { _all: true },
            }),
        ]);
        const meetingsSum = meetingsByAdvisorAndStatus.reduce((acc, e) => acc + (e._count?._all ?? 0), 0);
        const tasksSum = tasksByAdvisorAndStatus.reduce((acc, e) => acc + (e._count?._all ?? 0), 0);
        return {
            summary: {
                meetingsAll,
                tasksAll,
            },
            meetingsByAdvisorAndStatus,
            tasksByAdvisorAndStatus,
            meetingsSum,
            tasksSum,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = DashboardService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
