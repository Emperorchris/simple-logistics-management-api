import { IsEmail, IsEnum, IsNotEmpty, IsString } from "class-validator";
import { Status } from "../../../generated/prisma/client";

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsEnum(Status)
    // @IsNotEmpty()
    status: Status;

}