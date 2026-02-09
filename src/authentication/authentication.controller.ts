import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Ip, HttpCode } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { RegisterUserDto, LoginDto } from './dto/create-authentication.dto';
import { JwtAuthGuard } from 'guards/jwt-auth.guard';
import { RefreshTokenGuard } from 'guards/refresh-token.guard';

@Controller()
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) { }


  @Post("/register")
  create(@Body() createAuthenticationDto: RegisterUserDto, @Ip() ip: string) {
    return this.authenticationService.create(createAuthenticationDto, ip);
  }

  @Post("/login")
  @HttpCode(200)
  login(@Body() loginDto: LoginDto, @Ip() ip: string) {
    return this.authenticationService.login(loginDto, ip);
  }

  @UseGuards(JwtAuthGuard)
  @Post("/logout")
  logout(@Req() req) {
    return this.authenticationService.logout(req);
  }

  @UseGuards(JwtAuthGuard)
  @Get("/profile")
  getProfile(@Req() req) {
    return this.authenticationService.getProfile(req.user.id);
  }

  @UseGuards(RefreshTokenGuard)
  @Post("/refresh-token")
  refreshTokens(@Req() req) {
    return this.authenticationService.refreshTokens(req.user.userId, req.user.refreshToken);
  }
}
