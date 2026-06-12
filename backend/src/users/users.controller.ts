import { Controller, Get, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  findAll(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.usersService.findAll(+page, +limit);
  }

  @Get('me')
  getMe(@CurrentUser('sub') userId: string) {
    return this.usersService.findOne(userId);
  }

  @Get('me/history')
  getHistory(@CurrentUser('sub') userId: string) {
    return this.usersService.getHistory(userId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('me')
  updateProfile(@CurrentUser('sub') userId: string, @Body() body: any) {
    return this.usersService.updateProfile(userId, body);
  }

  @Patch('me/password')
  changePassword(@CurrentUser('sub') userId: string, @Body() body: any) {
    return this.usersService.changePassword(userId, body.oldPassword, body.newPassword);
  }

  @Patch(':id/block')
  @Roles(UserRole.ADMIN)
  blockUser(@Param('id') id: string, @Body() body: { block: boolean }) {
    return this.usersService.blockUser(id, body.block);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  delete(@Param('id') id: string) {
    return this.usersService.softDelete(id);
  }
}
