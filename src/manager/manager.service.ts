import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateManagerDto } from './dto/create-manager.dto';
import { UpdateManagerDto } from './dto/update-manager.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Role } from 'generated/prisma/enums';

@Injectable()
export class ManagerService {
  constructor(private prisma: PrismaService) { }
  async create(createManagerDto: CreateManagerDto) {
    try {
      const {userId } = createManagerDto;
      const user = await this.prisma.user.findUnique({
        where: { id: userId }
      })

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const checkManager = await this.prisma.manager.findUnique({
        where: { userId }
      })

      if (checkManager) {
        throw new BadRequestException('Manager already exists');
      }

      const manager = await this.prisma.manager.create({
        data: {
          userId,
        },
      })

      return {
        message: "Manager created successfully",
        data: manager,
      }
    } catch (error) {
      throw new BadRequestException({
        message: "Failed to create manager",
        error: error.message,
      })
    }
  }

  findAll() {
    return `This action returns all manager`;
  }

  findOne(id: number) {
    return `This action returns a #${id} manager`;
  }

  update(id: number, updateManagerDto: UpdateManagerDto) {
    return `This action updates a #${id} manager`;
  }

  async remove(id: string) {
    try {
      const checkManager = await this.prisma.manager.findUnique({
        where: { id },
      })
      if (!checkManager) {
        throw new NotFoundException('Manager not found');
      }
      const user = await this.prisma.user.update({
        where: { id: checkManager.userId },
        data: {
          role: Role.USER,
        }
      })
      const manager = await this.prisma.manager.delete({
        where: { id },
      })
      return {
        message: "Manager deleted successfully",
        data: manager,
      }
    } catch (error) {
      throw new BadRequestException({
        message: "Failed to delete manager",
        error: error.message,
      })
    }
  }
}
