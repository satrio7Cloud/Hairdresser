import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BarbersModule } from './barbers/barbers.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { ServicesModule } from './services/services.module.js';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '..', 'dist', 'client'),
      exclude: ['/api/{*path}'],
    }),
    ServicesModule,
    BarbersModule,
    BookingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
