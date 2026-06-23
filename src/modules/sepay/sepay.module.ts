import { Module } from '@nestjs/common';
import { SePayController } from './sepay.controller';
import { SePayService } from './sepay.service';
import { TelegramModule } from '../telegram/telegram.module';
import { SubscriptionSchedulerService } from './sub-scheduler.service';

@Module({
    imports: [
        TelegramModule,
    ],
    controllers: [SePayController],
    providers: [SePayService, SubscriptionSchedulerService],
    exports: [SePayService], // Export nếu các module khác cần gọi SePayService
})
export class SePayModule { }