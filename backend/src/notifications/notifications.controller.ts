import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get()
  findMine(@CurrentUser() user: any) { return this.service.findForUser(user.id); }

  @Patch(':id/read')
  markRead(@Param('id') id: string) { return this.service.markRead(id); }

  @Patch('read-all')
  markAllRead(@CurrentUser() user: any) { return this.service.markAllRead(user.id); }
}
