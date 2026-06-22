import { MeetingStatus } from "@prisma/client";
export declare class ListMeetingsDto {
    page?: number;
    limit?: number;
    advisorId?: string;
    studentId?: string;
    status?: MeetingStatus;
    from?: Date;
    to?: Date;
    sortBy?: "startsAt" | "createdAt" | "status";
    sortOrder?: "asc" | "desc";
}
