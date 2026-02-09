import { IsNotEmpty, IsString, IsEnum, IsOptional, IsPhoneNumber } from "class-validator";
import { Status, RiderAvailability } from "generated/prisma/enums";

export class CreateRiderDto {
    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsEnum(Status)
    @IsOptional()
    status: Status;

    @IsString()
    @IsNotEmpty()
    @IsPhoneNumber()
    phoneNumber: string;

    @IsString()
    @IsNotEmpty()
    address: string;

    @IsEnum(RiderAvailability)
    @IsOptional()
    availability: RiderAvailability;

}
