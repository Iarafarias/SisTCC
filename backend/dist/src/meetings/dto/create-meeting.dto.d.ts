import { MeetingStatus } from "@prisma/client";
export declare class CreateMeetingDto {
    advisorId: string;
    studentId: string;
    startsAt: Date;
    endsAt?: Date;
    location?: string;
    meetingLink?: string;
    minutes?: string;
    status?: MeetingStatus;
}
