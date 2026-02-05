import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from 'strategies/jwt.strategy';
import { RefreshTokenStrategy } from 'strategies/refresh-token.strategy';

@Module({
  controllers: [AuthenticationController],
  providers: [
    AuthenticationService,
    JwtStrategy,
    RefreshTokenStrategy,
  ],
  imports: [PrismaModule, PassportModule],
})
export class AuthenticationModule { }
