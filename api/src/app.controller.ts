import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './common/decorators/public.decorator';

/**
 * Controller raiz da aplicação.
 * 
 * Fornece endpoints básicos de health check e informações da API.
 */
@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * Endpoint de health check da API.
   * 
   * @returns Informações básicas sobre o status da API
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Health check da API' })
  @ApiResponse({
    status: 200,
    description: 'API está funcionando corretamente',
  })
  async getHealth() {
    return this.appService.getHealth();
  }
}

