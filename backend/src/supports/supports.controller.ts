import { Controller, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SupportsService } from './supports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('supports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('supports')
export class SupportsController {
  constructor(private supportsService: SupportsService) {}

  @Post('report/:reportId')
  toggle(@CurrentUser('sub') userId: string, @Param('reportId') reportId: string) {
    return this.supportsService.toggle(userId, reportId);
  }
}
