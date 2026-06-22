import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { ListTasksDto } from "./dto/list-tasks.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
export declare class TasksService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createTaskDto: CreateTaskDto): Prisma.Prisma__TaskClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        status: import(".prisma/client").$Enums.TaskStatus;
        advisorId: string;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(user: Express.User, query: ListTasksDto): Promise<{
        data: ({
            student: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                registrationNumber: string;
                tccTitle: string | null;
                status: import(".prisma/client").$Enums.StudentStatus;
                userId: string;
                advisorId: string;
            };
            advisor: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                expertiseArea: string | null;
                maxAdvisees: number;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            status: import(".prisma/client").$Enums.TaskStatus;
            advisorId: string;
            studentId: string;
            title: string;
            dueDate: Date;
            completedAt: Date | null;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        status: import(".prisma/client").$Enums.TaskStatus;
        advisorId: string;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }>;
    update(id: string, updateTaskDto: UpdateTaskDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        status: import(".prisma/client").$Enums.TaskStatus;
        advisorId: string;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
