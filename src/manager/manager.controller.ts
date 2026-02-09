import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ManagerService } from './manager.service';
import { CreateManagerDto } from './dto/create-manager.dto';
import { UpdateManagerDto } from './dto/update-manager.dto';
import { RoleGuard } from 'guards/roles.guard';
import { Roles } from 'decorator/role.decorator';
import { Role } from 'generated/prisma/enums';
import { UseGuards } from '@nestjs/common';
import { Public } from 'decorator/isPublic.decorator';
import { JwtAuthGuard } from 'guards/jwt-auth.guard';

@Controller('manager')
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.MANAGER, Role.ADMIN)
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Public()
  @Post("create")
  create(@Body() createManagerDto: CreateManagerDto) {
    return this.managerService.create(createManagerDto);
  }

  @Get("manager/all-managers")
  findAll() {
    return this.managerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.managerService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateManagerDto: UpdateManagerDto) {
    return this.managerService.update(+id, updateManagerDto);
  }


  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.managerService.remove(id);
  }
}
