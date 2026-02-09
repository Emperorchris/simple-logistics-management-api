import { ConflictException, ForbiddenException, HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto, LoginDto } from './dto/create-authentication.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SanitizeUser } from 'utility/sanitize.user';
import { Role, Status } from 'generated/prisma/enums';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthenticationService {
   constructor(
      private readonly prisma: PrismaService,
      private readonly jwtService: JwtService,
      private readonly configService: ConfigService,
   ) { }

   async create(createAuthenticationDto: RegisterUserDto, ipAddress: string) {
      try {
         const { password, name, email } = createAuthenticationDto;

         const checkUser = await this.prisma.user.findUnique({
            where: { email },
         });
         if (checkUser) {
            throw new ConflictException('Email already exists');
         }

         const saltRounds = 10;
         const hash = await bcrypt.hash(password, saltRounds);

         const user = await this.prisma.user.create({
            data: {
               email,
               name,
               password: hash,
               ipAddress: ipAddress,
               lastLoginIpAddress: ipAddress,
            },
            // select: {
            //   id: true,
            //   email: true,
            //   name: true,
            //   role: true,
            //   status: true,
            //   ipAddress: true,
            //   lastLoginIpAddress: true,
            //   createdAt: true,
            //   updatedAt: true,
            // }
         });

         const sanitizedUser = SanitizeUser(user);

         const tokens = await this.generateTokens(user.id);
         await this.updateRefreshToken(user.id, tokens.refreshToken);

         return {
            message: "User created successfully",
            data: sanitizedUser,
            tokens,
         };
      } catch (error) {
         throw new HttpException(error.message, error.status || 500);
      }
   }

   async login(loginDto: LoginDto, ipAddress: string) {
      try {
         const { email, password } = loginDto;
         const user = await this.prisma.user.findUnique({
            where: { email },
         });
         if (!user) {
            throw new NotFoundException('User not found');
         }

         const isMatch = await bcrypt.compare(password, user.password);
         if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
         }
         const sanitizedUser = SanitizeUser(user);

         const tokens = await this.generateTokens(user.id);
         await this.updateRefreshToken(user.id, tokens.refreshToken);
         await this.prisma.user.update({
            where: { id: user.id },
            data: {
               lastLoginIpAddress: ipAddress,
            },
         });

         if (user.role == Role.RIDER) {
            const rider = await this.prisma.rider.findUnique({
               where: { userId: user.id }
            })
            if (!rider) {
               // throw new NotFoundException('Rider not found');
               return {
                  message: "Login Successful",
                  data: sanitizedUser,
                  tokens,
               }
            }

            if (rider.status == Status.INACTIVE) {
               throw new UnauthorizedException('Rider is inactive');
            } else if (rider.status == Status.PENDING) {
               throw new UnauthorizedException('Rider is pending');
            } else if (rider.status == Status.SUSPENDED) {
               throw new UnauthorizedException('Rider is suspended');
            }

            sanitizedUser["rider"] = rider;
            return {
               message: "Login Successful",
               data: sanitizedUser,
               tokens,
            }
         }


         if (user.role == Role.MANAGER) {
            const manager = await this.prisma.manager.findUnique({
               where: { userId: user.id }
            })
            if (!manager) {
               // throw new NotFoundException('Manager not found');
               return {
                  message: "Login Successful",
                  data: sanitizedUser,
               }
            }

            sanitizedUser["manager"] = manager;
            return {
               message: "Login Successful",
               data: sanitizedUser,
               tokens,
            }
         }


         return {
            message: 'Login successful',
            data: sanitizedUser,
            tokens,
         };
      } catch (error) {
         throw new HttpException(error.message, error.status || 500);
      }
   }

   async logout(req) {
      try {
         
      } catch (error) {

      }
   }


   async refreshTokens(userId: string, refreshToken: string) {
      const user = await this.prisma.user.findUnique({
         where: { id: userId }
      })

      if (!user || user.status !== Status.ACTIVE) {
         throw new ForbiddenException('Access Denied');
      }
      const tokens = await this.generateTokens(user.id);

      // const storedToken = await this.prisma.refreshToken.findFirst({
      //    where: {
      //       userId,
      //       token: refreshToken,
      //       expiryDate: { gte: new Date() }, // Not expired
      //    },
      // });

      // if (!storedToken) {
      //    throw new ForbiddenException('Invalid or expired refresh token');
      // }

      // await this.prisma.refreshToken.delete({
      //    where: { id: storedToken.id },
      // });

      // await this.prisma.refreshToken.create({
      //    data: {
      //       userId: user.id,
      //       token: tokens.refreshToken,
      //       expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      //    },
      // });

      return tokens;
   }

   private async generateTokens(userId) {
      const payload = { sub: userId };

      const [accessToken, refreshToken] = await Promise.all([
         this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>('jwtSecret'),
            expiresIn: '7h',
         }),
         this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>('jwtRefreshSecret'),
            expiresIn: '7d',
         }),
      ]);

      // const accessToken = await this.jwtService.sign(payload);
      // const refreshToken = uuidv4();

      return {
         accessToken,
         refreshToken,
      }
   }

   private async updateRefreshToken(userId: string, refreshToken: string) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 7); // 7 days from now

      await this.prisma.refreshToken.create({
         data: {
            token: refreshToken,
            userId,
            expiryDate,
         },
      });
   }


   async getProfile(userId: string) {
      try {
         const user = await this.prisma.user.findUnique({
            where: { id: userId },
            // include: {
            //    rider: true,
            //    manager: true,
            // }
         })
         if (!user) {
            throw new NotFoundException('User not found');
         }
         const sanitizedUser = SanitizeUser(user)

         if (user.role == Role.RIDER) {
            const rider = await this.prisma.rider.findUnique({
               where: { userId: user.id }
            })
            if (!rider) {
               throw new NotFoundException('Rider not found');
            }
            sanitizedUser["rider"] = rider;
         }

         if (user.role == Role.MANAGER) {
            const manager = await this.prisma.manager.findUnique({
               where: { userId: user.id }
            })
            if (!manager) {
               throw new NotFoundException('Manager not found');
            }
            sanitizedUser["manager"] = manager;
         }
         return sanitizedUser;
      } catch (error) {
         throw new HttpException(error.message, error.status || 500);
      }
   }


}
