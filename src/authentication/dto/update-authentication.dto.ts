import { PartialType } from '@nestjs/mapped-types';
import { RegisterUserDto } from './create-authentication.dto';

export class UpdateAuthenticationDto extends PartialType(RegisterUserDto) { }


