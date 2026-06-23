import { Injectable, BadRequestException, UnauthorizedException, Logger } from '@nestjs/common';
import { TelegramService } from '../telegram/telegram.service';
import { SePayWebhookDto } from './dto/sepay-webhook.dto';

@Injectable()
export class SePayService {
    private readonly logger = new Logger(SePayService.name);

    constructor(private readonly telegramService: TelegramService) { }

    async processWebhook(payload: SePayWebhookDto, authToken: string) {
        // -------------------------------------------------------------------------
        // BƯỚC 1: XÁC THỰC BẢO MẬT (AUTHENTICATION)
        // -------------------------------------------------------------------------
        if (authToken !== process.env.API_KEY_SEPAY) {
            this.logger.error('Cảnh báo: Phát hiện request không hợp lệ (Sai API Key)');
            throw new UnauthorizedException('Unauthorized API Key');
        }

        const { content, transferAmount } = payload;
        const referenceCode = payload.referenceCode || `SP_REF_${payload.id}`;

        // -------------------------------------------------------------------------
        // BƯỚC 2: CHỐNG TRÙNG LẶP GIAO DỊCH (IDEMPOTENCY)
        // -------------------------------------------------------------------------
        // THỰC TẾ: const isExist = await this.transactionRepo.findOne({ referenceNumber });
        const isExist = false; // Giả lập chưa tồn tại
        if (isExist) {
            this.logger.warn(`Giao dịch ${referenceCode} đã được xử lý trước đó. Bỏ qua.`);
            return { status: 'ignored', reason: 'Duplicated transaction' };
        }

        // 1. TÌM ĐƠN HÀNG TRONG DATABASE
        // Thực tế: const order = await prisma.order.findUnique({ where: { orderId } });

        // Giả lập DB trả về:
        const mockOrderFromDb = {
            orderId: 8888,
            chatId: 1418820735, // <--- ĐÂY LÀ CHAT ID CỦA USER VỪA CHAT VỚI BOT
            expectedAmount: 40000,
            status: 'pending'
        };

        if (!mockOrderFromDb || mockOrderFromDb.status !== 'pending') {
            return { status: 'failed', reason: 'Order not found or already paid' };
        }

        if (transferAmount < mockOrderFromDb.expectedAmount) {
            // Báo cho user biết chuyển thiếu
            await this.telegramService.sendMessage(
                mockOrderFromDb.chatId,
                `⚠️ Lỗi: Bạn chuyển thiếu tiền! Yêu cầu ${mockOrderFromDb.expectedAmount}đ nhưng chỉ nhận được ${transferAmount}đ.`
            );
            return { status: 'failed' };
        }

        // 2. CẬP NHẬT DATABASE THÀNH CÔNG
        // Thực tế: await prisma.order.update({ status: 'paid' })

        // 3. BẮN TIN NHẮN XÁC NHẬN CHO ĐÚNG USER ĐÓ
        const successMsg =
            `🎉 **THANH TOÁN THÀNH CÔNG** 🎉\n\n` +
            `✅ Hệ thống đã nhận được ${transferAmount.toLocaleString('vi-VN')}đ\n` +
            `🔥 Slot YouTube của bạn đã được kích hoạt thành công!`;

        await this.telegramService.sendMessage(mockOrderFromDb.chatId, successMsg);

        return { status: 'success' };
    }
}