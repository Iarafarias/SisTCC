import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { IsEmail, IsEnum, IsString, MaxLength, MinLength } from "class-validator";

export class CreateUserDto {
  @ApiProperty({ example: "Maria Souza" })
  @IsString()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: "maria@tcc.edu" })
  @IsEmail()
  email!: string;

  @ApiProperty({ enum: Role, example: Role.STUDENT })
  @IsEnum(Role)
  role!: Role;

  @ApiProperty({ example: "password123" })
  @IsString()
  @MinLength(6)
  password!: string;
}
