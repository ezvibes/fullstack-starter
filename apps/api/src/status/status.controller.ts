import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import type { StatusResponse } from '@starter/contracts';
class StatusResponseDto implements StatusResponse {
  @ApiProperty({ example: 'starter-api' }) service!: string;
  @ApiProperty({ example: '1' }) apiVersion!: '1';
  @ApiProperty({ example: 'connected' }) database!: 'connected';
}
@ApiTags('Status')
@Controller({ path: 'status', version: '1' })
export class StatusController {
  constructor(private readonly db: DataSource) {}
  @Get()
  @ApiOkResponse({ type: StatusResponseDto })
  async status(): Promise<StatusResponse> {
    try { await this.db.query('SELECT 1'); }
    catch { throw new ServiceUnavailableException('Database unavailable'); }
    return { service: 'starter-api', apiVersion: '1', database: 'connected' };
  }
}
