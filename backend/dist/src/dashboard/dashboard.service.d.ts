import { PrismaService } from "../prisma/prisma.service";
export interface CoordinationAdvisorSummary {
    id: string;
    name: string;
    email: string;
    studentsCount: number;
    meetingsCount: number;
    tasksCount: number;
    meetingsByStatus: Record<string, number>;
    tasksByStatus: Record<string, number>;
}
export interface CoordinationDashboardOverview {
    summary: {
        advisors: number;
        students: number;
        meetings: number;
        tasks: number;
        meetingsAll: number;
        tasksAll: number;
    };
    advisors: CoordinationAdvisorSummary[];
    studentsByAdvisor: Array<{
        id: string;
        name: string;
        count: number;
    }>;
}
export declare class DashboardService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getStats(): Promise<{
        students: number;
        advisors: number;
        meetings: number;
        tasks: number;
        tasksByStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.TaskGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
    }>;
    getCoordinationOverview(startDate?: string, endDate?: string): Promise<CoordinationDashboardOverview>;
    getCoordinationOverviewDebug(startDate?: string, endDate?: string): Promise<{
        summary: {
            meetingsAll: number;
            tasksAll: number;
        };
        meetingsByAdvisorAndStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.MeetingGroupByOutputType, ("advisorId" | "status")[]> & {
            _count: {
                _all: number;
            };
        })[];
        tasksByAdvisorAndStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.TaskGroupByOutputType, ("advisorId" | "status")[]> & {
            _count: {
                _all: number;
            };
        })[];
        meetingsSum: number;
        tasksSum: number;
    }>;
}
