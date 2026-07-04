import { DashboardService } from "./dashboard.service";
export declare class DashboardDebugController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getCoordinationDebug(startDate?: string, endDate?: string): Promise<{
        summary: {
            meetingsAll: number;
            tasksAll: number;
        };
        meetingsByAdvisorAndStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.MeetingGroupByOutputType, ("status" | "advisorId")[]> & {
            _count: {
                _all: number;
            };
        })[];
        tasksByAdvisorAndStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.TaskGroupByOutputType, ("status" | "advisorId")[]> & {
            _count: {
                _all: number;
            };
        })[];
        meetingsSum: number;
        tasksSum: number;
    }>;
}
