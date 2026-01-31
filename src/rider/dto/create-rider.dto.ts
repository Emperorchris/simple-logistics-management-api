import { IsNotEmpty, IsString, IsEnum } from "class-validator";
import { Status, RiderAvailability } from "generated/prisma/enums";

export class CreateRiderDto {
    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsEnum(Status)
    status: Status;

    @IsString()
    @IsNotEmpty()
    phoneNumber: string;

    @IsString()
    @IsNotEmpty()
    address: string;

    @IsEnum(RiderAvailability)
    availability: RiderAvailability;

}
