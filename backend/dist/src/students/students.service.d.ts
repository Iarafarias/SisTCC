import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateStudentDto } from "./dto/create-student.dto";
import { ListStudentsDto } from "./dto/list-students.dto";
import { UpdateStudentDto } from "./dto/update-student.dto";
export declare class StudentsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createStudentDto: CreateStudentDto): Prisma.Prisma__StudentClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        registrationNumber: string;
        tccTitle: string | null;
        status: import(".prisma/client").$Enums.StudentStatus;
        userId: string;
        advisorId: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(user: Express.User, query: ListStudentsDto): Promise<{
        data: ({
            advisor: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                expertiseArea: string | null;
                maxAdvisees: number;
            };
            user: {
                id: string;
                name: string;
                email: string;
                passwordHash: string;
                role: import(".prisma/client").$Enums.Role;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            registrationNumber: string;
            tccTitle: string | null;
            status: import(".prisma/client").$Enums.StudentStatus;
            userId: string;
            advisorId: string;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        advisor: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expertiseArea: string | null;
            maxAdvisees: number;
        };
        user: {
            id: string;
            name: string;
            email: string;
            passwordHash: string;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        registrationNumber: string;
        tccTitle: string | null;
        status: import(".prisma/client").$Enums.StudentStatus;
        userId: string;
        advisorId: string;
    }>;
    update(id: string, updateStudentDto: UpdateStudentDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        registrationNumber: string;
        tccTitle: string | null;
        status: import(".prisma/client").$Enums.StudentStatus;
        userId: string;
        advisorId: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
