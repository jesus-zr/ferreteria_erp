import { Controller, Get } from '@nestjs/common';
import { AppService, ApiStatus } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getStatus(): ApiStatus {
    return this.appService.getStatus();
  }

  @Get('health')
  getHealth(): Promise<ApiStatus> {
    return this.appService.getHealth();
  }
}
