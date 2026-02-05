import { PassportStrategy } from "@nestjs/passport"
import { Strategy } from "passport-jwt"
import { PrismaService } from "src/prisma/prisma.service"
import { ConfigService } from "@nestjs/config"
import { ExtractJwt } from "passport-jwt"
import { UnauthorizedException } from "@nestjs/common"
import { Injectable } from "@nestjs/common"
import { Role, Status } from "generated/prisma/enums"
import { Request } from "express"

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            passReqToCallback: true,
            secretOrKey: configService.getOrThrow<string>('jwtRefreshSecret'),
        })
    }

    async validate(req: Request, payload: { sub: string, email: string, role: Role }) {
        const authHeader = req.get('Authorization');
        if (!authHeader) {
            throw new UnauthorizedException('No authorization header found');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
        });
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (user.status !== Status.ACTIVE) {
            throw new UnauthorizedException('User is not active');
        }

        const refreshToken = authHeader.replace('Bearer', '').trim();
        
        return {
            userId: payload.sub,
            refreshToken,
        };
    }
}