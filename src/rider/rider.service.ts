import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateRiderDto } from './dto/create-rider.dto';
import { UpdateRiderDto } from './dto/update-rider.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Role, Status } from 'generated/prisma/enums';
import { SanitizeUser } from 'utility/sanitize.user';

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
        throw new NotFoundException({
          message: "User not found",
        });
      }

      const checkRider = await this.prisma.rider.findUnique({
        where: { userId }
      })

      if (checkRider) {
        throw new BadRequestException({
          message: "Rider already exists",
        });
      }

      const rider = await this.prisma.rider.create({
        data: {
          userId,
          ...rest
        },
      })

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          role: Role.RIDER,
        }
      })

      return {
        message: "Rider created successfully",
        data: rider,
      }


    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to create rider",
        error: error.message,
      })
    }
  }


  async getProfile(userId: string) {
    try {
      const rider = await this.prisma.rider.findUnique({
        where: { userId },
        include: {
          user: true,
        }
      })

      if (!rider) {
        throw new NotFoundException('Rider not found');
      }
      const sanitizedUser = SanitizeUser(rider.user);
      return {
        message: "Rider found successfully",
        data: {
          ...rider,
          user: sanitizedUser,
        },
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to get rider",
        error: error.message,
      })
    }
  }




  async update(id: string, updateRiderDto: UpdateRiderDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      })

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const checkRider = await this.prisma.rider.findUnique({
        where: { userId: user.id },
      })
      if (!checkRider) {
        throw new NotFoundException('Rider not found');
      }
      const rider = await this.prisma.rider.update({
        where: { id: checkRider.id },
        data: updateRiderDto,
        include: {
          user: true,
        }
      })
      const sanitizedUser = SanitizeUser(rider.user);
      return {
        message: "Rider updated successfully",
        data: {
          ...rider,
          user: sanitizedUser,
        },
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to update rider",
        error: error.message,
      })
    }
  }

  async remove(id: string) {
    try {
      const checkRider = await this.prisma.rider.findUnique({
        where: { id },
      })
      if (!checkRider) {
        throw new NotFoundException('Rider not found');
      }
      const user = await this.prisma.user.update({
        where: { id: checkRider.userId },
        data: {
          role: Role.USER,
        }
      })
      const rider = await this.prisma.rider.delete({
        where: { id },
      })
      return {
        message: "Rider deleted successfully",
        data: rider,
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to delete rider",
        error: error.message,
      })
    }
  }
}
