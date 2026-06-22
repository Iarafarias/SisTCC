import { TaskStatus } from "@prisma/client";
export declare class CreateTaskDto {
    advisorId: string;
    studentId: string;
    title: string;
    description?: string;
    dueDate: Date;
    status?: TaskStatus;
}
