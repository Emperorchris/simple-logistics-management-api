import { PartialType } from '@nestjs/mapped-types';
import { CreateRiderDto } from './create-rider.dto';
import { IsEnum, IsNotEmpty, IsOptional, IsPhoneNumber, IsString } from 'class-validator';
import { Status } from 'generated/prisma/enums';
import { RiderAvailability } from 'generated/prisma/enums';

export class UpdateRiderDto {
    @IsEnum(Status)
    @IsOptional()
    status: Status;

    @IsString()
    @IsNotEmpty()
    @IsPhoneNumber()
    @IsOptional()
    phoneNumber: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    address: string;

    @IsEnum(RiderAvailability)
    @IsOptional()
    availability: RiderAvailability;
}
