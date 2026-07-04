import { CreateTaskDto } from "./dto/create-task.dto";
import { ListTasksDto } from "./dto/list-tasks.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(createTaskDto: CreateTaskDto): import(".prisma/client").Prisma.Prisma__TaskClient<{
        id: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        description: string | null;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(req: {
        user: Express.User;
    }, query: ListTasksDto): Promise<{
        data: ({
            advisor: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                expertiseArea: string | null;
                maxAdvisees: number;
            };
            student: {
                id: string;
                registrationNumber: string;
                tccTitle: string | null;
                status: import(".prisma/client").$Enums.StudentStatus;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                advisorId: string;
            };
        } & {
            id: string;
            status: import(".prisma/client").$Enums.TaskStatus;
            createdAt: Date;
            updatedAt: Date;
            advisorId: string;
            description: string | null;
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
    findOne(req: {
        user: Express.User;
    }, id: string): Promise<{
        advisor: {
            id: string;
            userId: string;
        };
        student: {
            id: string;
            userId: string;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        description: string | null;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }>;
    update(req: {
        user: Express.User;
    }, id: string, updateTaskDto: UpdateTaskDto): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.TaskStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        description: string | null;
        studentId: string;
        title: string;
        dueDate: Date;
        completedAt: Date | null;
    }>;
    remove(req: {
        user: Express.User;
    }, id: string): Promise<{
        message: string;
    }>;
}
