import { DashboardService } from "./dashboard.service";
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getStats(): Promise<{
        students: number;
        advisors: number;
        meetings: number;
        tasks: number;
        tasksByStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.TaskGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
    }>;
    getCoordinationOverview(startDate?: string, endDate?: string): Promise<import("./dashboard.service").CoordinationDashboardOverview>;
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
