// ...existing code...
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PG_POOL } from './database.constants'; // adjust path if needed

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: PG_POOL,
      useFactory: (configService: ConfigService): Pool => {
        const pool = new Pool({
          user: configService.get<string>('DB_USER'), // likely DB_USER, not 'host'
          host: configService.get<string>('DB_HOST') || 'localhost',
          database: configService.get<string>('DB_NAME') || 'postgres',
          password: configService.get<string>('DB_PASS') || undefined,
          port: parseInt(configService.get<string>('DB_PORT') ?? '5432', 10),
        });
        return pool;
      },
      inject: [ConfigService],
    },
  ],
  exports: [PG_POOL],
})
export class DatabaseModule {}
// ...existing code...