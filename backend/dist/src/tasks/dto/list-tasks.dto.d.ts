import { TaskStatus } from "@prisma/client";
export declare class ListTasksDto {
    page?: number;
    limit?: number;
    advisorId?: string;
    studentId?: string;
    status?: TaskStatus;
    search?: string;
    dueFrom?: Date;
    dueTo?: Date;
    sortBy?: "dueDate" | "createdAt" | "status" | "title";
    sortOrder?: "asc" | "desc";
}
