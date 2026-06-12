import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('comments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Public()
  @Get('report/:reportId')
  findByReport(@Param('reportId') reportId: string) {
    return this.commentsService.findByReport(reportId);
  }

  @ApiBearerAuth()
  @Post('report/:reportId')
  create(
    @CurrentUser('sub') userId: string,
    @Param('reportId') reportId: string,
    @Body() body: { content: string },
  ) {
    return this.commentsService.create(userId, reportId, body.content);
  }

  @ApiBearerAuth()
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.commentsService.remove(id, user.sub, user.role);
  }
}
