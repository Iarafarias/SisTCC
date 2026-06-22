import { PrismaService } from "../prisma/prisma.service";
export declare class DashboardService {
    private readonly prisma;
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
}
