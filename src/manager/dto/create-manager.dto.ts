import { IsNotEmpty, IsString } from "class-validator";

export class CreateManagerDto {
    @IsString()
    @IsNotEmpty()
    userId: string;
}
