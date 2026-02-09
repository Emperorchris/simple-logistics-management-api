import { Module } from '@nestjs/common';
import { RiderService } from './rider.service';
import { RiderController } from './rider.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtStrategy } from 'strategies/jwt.strategy';

@Module({
  controllers: [RiderController],
  providers: [RiderService, JwtStrategy],
  imports: [PrismaModule],
})
export class RiderModule {}
