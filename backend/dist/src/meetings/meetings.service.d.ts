import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateMeetingDto } from "./dto/create-meeting.dto";
import { ListMeetingsDto } from "./dto/list-meetings.dto";
import { UpdateMeetingDto } from "./dto/update-meeting.dto";
export declare class MeetingsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createMeetingDto: CreateMeetingDto): Prisma.Prisma__MeetingClient<{
        id: string;
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        studentId: string;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(user: Express.User, query: ListMeetingsDto): Promise<{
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
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    name: string;
                    email: string;
                    passwordHash: string;
                    role: import(".prisma/client").$Enums.Role;
                    isActive: boolean;
                };
            } & {
                id: string;
                status: import(".prisma/client").$Enums.StudentStatus;
                createdAt: Date;
                updatedAt: Date;
                advisorId: string;
                userId: string;
                registrationNumber: string;
                tccTitle: string | null;
            };
        } & {
            id: string;
            startsAt: Date;
            endsAt: Date | null;
            location: string | null;
            meetingLink: string | null;
            minutes: string | null;
            status: import(".prisma/client").$Enums.MeetingStatus;
            createdAt: Date;
            updatedAt: Date;
            advisorId: string;
            studentId: string;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(user: Express.User, id: string): Promise<{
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
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        studentId: string;
    }>;
    update(user: Express.User, id: string, updateMeetingDto: UpdateMeetingDto): Promise<{
        id: string;
        startsAt: Date;
        endsAt: Date | null;
        location: string | null;
        meetingLink: string | null;
        minutes: string | null;
        status: import(".prisma/client").$Enums.MeetingStatus;
        createdAt: Date;
        updatedAt: Date;
        advisorId: string;
        studentId: string;
    }>;
    remove(user: Express.User, id: string): Promise<{
        message: string;
    }>;
}
