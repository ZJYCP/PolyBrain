import { Controller, Get } from '@nestjs/common';
import type { HealthCheckResponse } from '@polybrain/types';

/**
 * Health check controller
 * Provides endpoint for monitoring and load balancer health checks
 */
@Controller('health')
export class HealthController {
  /**
   * Health check endpoint
   * @returns Health status response
   */
  @Get()
  check(): HealthCheckResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.0.1',
    };
  }
}
