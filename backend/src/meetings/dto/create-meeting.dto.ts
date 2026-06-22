import { ApiProperty } from "@nestjs/swagger";
import { MeetingStatus } from "@prisma/client";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from "class-validator";

export class CreateMeetingDto {
  @ApiProperty()
  @IsUUID()
  advisorId!: string;

  @ApiProperty()
  @IsUUID()
  studentId!: string;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  startsAt!: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endsAt?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  meetingLink?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  minutes?: string;

  @ApiProperty({ enum: MeetingStatus, required: false })
  @IsOptional()
  @IsEnum(MeetingStatus)
  status?: MeetingStatus;
}
