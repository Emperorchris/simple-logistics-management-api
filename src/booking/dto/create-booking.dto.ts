import { IsString, IsEnum } from "class-validator";
import { BookingStatus } from "generated/prisma/enums";

export class CreateBookingDto {
    @IsString()
    userId: string;

    @IsString()
    riderId: string;

    @IsEnum(BookingStatus)
    status: BookingStatus;

}
