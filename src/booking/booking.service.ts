import { Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus } from 'generated/prisma/enums';
import { SanitizeUser } from 'utility/sanitize.user';

@Injectable()
export class BookingService {
  constructor(private readonly prisma: PrismaService) { }
  async create(createBookingDto: CreateBookingDto, req: any) {
    try {
      const { userId, riderId, info, status } = createBookingDto;

      if (userId != null && userId !== '') {
        const user = await this.prisma.user.findUnique({
          where: {
            id: userId
          }
        })
        if (!user) {
          throw new UnauthorizedException({
            message: "Invalid user ID",
            statusCode: 422
          })
        }
      }

      if (riderId != null && riderId !== '') {
        const rider = await this.prisma.rider.findUnique({
          where: {
            id: riderId
          }
        })
        if (!rider) {
          throw new UnauthorizedException({
            message: "Invalid rider ID",
            statusCode: 422
          })
        }
      }

      const user = req.user;
      if (!user) {
        throw new UnauthorizedException({
          message: "Not authenticated",
          statusCode: 401
        })
      }

      const booking = await this.prisma.booking.create({
        data: {
          userId: userId ?? user.id ?? null,
          riderId: riderId ?? null,
          info: info,
          status: status ?? BookingStatus.PENDING
        }
      })

      return {
        message: "Booking created successfully",
        statusCode: 201,
        data: booking
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to create booking",
        error: error,
        statusCode: 500
      })
    }
  }

  async findAll() {
    try {
      const bookings = await this.prisma.booking.findMany({
        include: {
          user: true,
          rider: true
        }
      })
      return {
        message: "Bookings fetched successfully",
        statusCode: 200,
        data: bookings
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to fetch bookings",
        error: error,
        statusCode: 500
      })
    }
  }

  async findOne(id: string) {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: {
          id: id
        }
      })
      if (!booking) {
        throw new NotFoundException({
          message: "Booking not found",
          statusCode: 404
        })
      }
      return {
        message: "Booking fetched successfully",
        statusCode: 200,
        data: booking
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to fetch booking",
        error: error,
        statusCode: 500
      })
    }
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
    try {
      const booking = await this.prisma.booking.update({
        where: {
          id: id
        },
        data: updateBookingDto,
        include: {
          user: true,
          rider: true
        }
      })
      if (!booking) {
        throw new NotFoundException({
          message: "Booking not found",
          statusCode: 404
        })
      }
      const sanitizedUser = SanitizeUser(booking.user)
      return {
        message: "Booking updated successfully",
        statusCode: 200,
        data: {
          ...booking,
          user: sanitizedUser,
        }
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to update booking",
        error: error,
        statusCode: 500
      })
    }
  }

  async remove(id: string) {
    try {
      const booking = await this.prisma.booking.delete({
        where: {
          id: id
        }
      })

      return {
        message: "Booking deleted successfully",
        statusCode: 200,
        data: booking
      }
    } catch (error) {
      throw new InternalServerErrorException({
        message: "Failed to delete booking",
        error: error,
        statusCode: 500
      })
    }
  }
}
