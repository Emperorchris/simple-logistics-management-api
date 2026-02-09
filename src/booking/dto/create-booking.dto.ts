import { IsString, IsEnum, IsOptional } from "class-validator";
import { BookingStatus } from "generated/prisma/enums";

export class CreateBookingDto {
    @IsString()
    @IsOptional()
    userId?: string;

    @IsString()
    @IsOptional()
    riderId?: string;

    @IsString()
    info: string;

    @IsEnum(BookingStatus)
    @IsOptional()
    status: BookingStatus;

}
