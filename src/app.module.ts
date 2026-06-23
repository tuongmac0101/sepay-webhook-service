import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { SePayModule } from './modules/sepay/sepay.module';
import { TelegramModule } from './modules/telegram/telegram.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(), // Kích hoạt tính năng lập lịch toàn cục
    SePayModule,
    TelegramModule,
  ],
})
export class AppModule { }