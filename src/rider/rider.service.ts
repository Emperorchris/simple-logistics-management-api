import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateRiderDto } from './dto/create-rider.dto';
import { UpdateRiderDto } from './dto/update-rider.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Status } from 'generated/prisma/enums';

@Injectable()
export class RiderService {
  constructor(private prisma: PrismaService) { }

  async create(createRiderDto: CreateRiderDto) {
    try {
      const { userId, ...rest } = createRiderDto;
      const user = await this.prisma.user.findUnique({
        where: { id: userId }
      })

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const rider = await this.prisma.rider.create({
        data: {
          userId,
          ...rest
        },
      })

      return {
        message: "Rider created successfully",
        data: rider,
      }


    } catch (error) {
      throw new BadRequestException({
        message: "Failed to create rider",
        error: error.message,
      })
    }
  }

  findAll() {
    return `This action returns all rider`;
  }

  findOne(id: number) {
    return `This action returns a #${id} rider`;
  }

  update(id: number, updateRiderDto: UpdateRiderDto) {
    return `This action updates a #${id} rider`;
  }

  remove(id: number) {
    return `This action removes a #${id} rider`;
  }
}
