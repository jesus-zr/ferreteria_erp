import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface ApiStatus {
  status: string;
  service: string;
  database?: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  constructor(private readonly dataSource: DataSource) {}

  getStatus(): ApiStatus {
    return {
      status: 'ok',
      service: 'Ferretería ERP API',
      timestamp: new Date().toISOString(),
    };
  }

  async getHealth(): Promise<ApiStatus> {
    await this.dataSource.query('SELECT 1');

    return {
      ...this.getStatus(),
      database: 'connected',
    };
  }
}
