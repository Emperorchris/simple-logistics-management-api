import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { RiderModule } from './rider/rider.module';
import { ManagerModule } from './manager/manager.module';
import { PrismaController } from './prisma/prisma.controller';
import { PrismaService } from './prisma/prisma.service';
import { BookingModule } from './booking/booking.module';


@Module({
  imports: [UserModule, RiderModule, ManagerModule, BookingModule],
  controllers: [AppController, PrismaController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
