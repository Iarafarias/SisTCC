import { StudentStatus } from "@prisma/client";
export declare class CreateStudentDto {
    userId: string;
    advisorId: string;
    registrationNumber: string;
    tccTitle?: string;
    status?: StudentStatus;
}
