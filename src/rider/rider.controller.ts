import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { RiderService } from './rider.service';
import { CreateRiderDto } from './dto/create-rider.dto';
import { UpdateRiderDto } from './dto/update-rider.dto';
import { JwtAuthGuard } from 'guards/jwt-auth.guard';
import { Public } from 'decorator/isPublic.decorator';
import { RoleGuard } from 'guards/roles.guard';
import { Roles } from '../../decorator/role.decorator';
import { Role } from 'generated/prisma/enums';

@Controller('rider')
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.RIDER, Role.MANAGER, Role.ADMIN)
export class RiderController {
  constructor(private readonly riderService: RiderService) {}

  @Public()
  @Post("create")
  create(@Body() createRiderDto: CreateRiderDto) {
    return this.riderService.create(createRiderDto);
  }

  // @Get("manager/all-riders")
  // findAll() {
  //   return this.riderService.findAll();
  // }

  @Get('profile')
  getProfile(@Req() req) {
    return this.riderService.getProfile(req.user.id);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.riderService.findOne(+id);
  // } 

  @Patch()
  update(@Req() req, @Body() updateRiderDto: UpdateRiderDto) {
    return this.riderService.update(req.user.id, updateRiderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.riderService.remove(id);
  }
}
