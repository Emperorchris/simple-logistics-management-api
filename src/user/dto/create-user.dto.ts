import { IsEmail, IsEnum, IsNotEmpty, IsString } from "class-validator";
import { Status } from "../../../generated/prisma/client";

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;


}