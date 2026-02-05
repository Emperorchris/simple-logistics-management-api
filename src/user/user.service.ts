import { HttpException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createUserDto: CreateUserDto) {
    try {
      const { password, email, name } = createUserDto;

      const saltRounds = 10;
      const hash = await bcrypt.hash(password, saltRounds);
      const user = await this.prisma.user.create({
        data: {
          email,
          name,
          password: hash,
        },
      });
      return {
        message: "User created successfully",
        data: user,
      };
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  findAll() {
    return `This action returns all user`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
