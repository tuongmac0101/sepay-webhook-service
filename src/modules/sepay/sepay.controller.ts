import {
    Controller,
    Post,
    Body,
    Headers,
    HttpCode,
    HttpStatus,
    Logger
} from '@nestjs/common';
import { SePayService } from './sepay.service';
import { SePayWebhookDto } from './dto/sepay-webhook.dto';

@Controller('webhook/sepay')
export class SePayController {
    private readonly logger = new Logger(SePayController.name);

    constructor(private readonly sepayService: SePayService) { }

    /**
     * Endpoint nhận Webhook từ SePay
     * URL thực tế khi deploy: POST https://domain-cua-ban.com/webhook/sepay
     */
    @Post()
    @HttpCode(HttpStatus.OK) // Luôn trả về 200 OK cho SePay biết server đã nhận được thông báo
    async handleWebhook(
        @Body() payload: SePayWebhookDto,
        @Headers('Authorization') authHeader: string,
    ) {
        this.logger.log(`📥 Nhận Webhook từ SePay cho giao dịch: ${payload.referenceNumber}`);

        // Bóc tách Token từ Header (Hỗ trợ Bearer, Apikey, ApiKey hoặc gửi token trực tiếp)
        let token = '';
        if (authHeader) {
            token = authHeader.replace(/^(Bearer|Apikey|ApiKey|apikey)\s+/i, '').trim();
        }

        // Đẩy xuống tầng Service xử lý logic lõi (Kiểm tra tiền, DB, gửi Telegram)
        const result = await this.sepayService.processWebhook(payload, token);

        // Trả về JSON cho hệ thống Webhook của SePay ghi log lại
        return {
            success: true,
            message: 'Webhook processed',
            data: result,
        };
    }
}