import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "src/prisma/prisma.service";
import { Role } from "utility/common/role.enum";
import { SanitizeUser } from "utility/sanitize.user";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow<string>('jwtSecret'),
        })
    }

    async validate(payload: { sub: string, email: string, role: Role }) {
        console.log("inside JWT validate");
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
                // include: {
                    // rider: true,
                    // manager: true,
                // }
            })
            if (!user) {
                throw new UnauthorizedException('User not found');
            }
            const sanitizedUser = SanitizeUser(user)
            return sanitizedUser;
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}