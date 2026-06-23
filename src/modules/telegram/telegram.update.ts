import { Update, Ctx, Start, Action, On, Message, Help, Command } from 'nestjs-telegraf';
import { Context, Markup } from 'telegraf';
import { Logger } from '@nestjs/common';

@Update()
export class TelegramUpdate {
    private readonly logger = new Logger(TelegramUpdate.name);

    // 1. Lắng nghe lệnh /start
    @Start()
    async onStart(@Ctx() ctx: Context) {
        const user = ctx.from as any;
        this.logger.log(`User ${user.first_name} (ID: ${user.id}) vừa gõ /start`);

        // Gửi tin nhắn kèm Nút bấm (Inline Keyboard)
        await ctx.reply(
            `Chào mừng ${user.first_name} đến với hệ thống gia hạn Slot YouTube Family tự động! 📺\n\n` +
            `Vui lòng chọn gói dịch vụ bạn muốn gia hạn:`,
            Markup.inlineKeyboard([
                [Markup.button.callback('🛒 Gia Hạn 1 Slot (40k/tháng)', 'buy_slot_1')],
                [Markup.button.callback('🛒 Gia Hạn 2 Slot (80k/tháng)', 'buy_slot_2')],
            ])
        );
    }

    // 2. Lắng nghe sự kiện khi User bấm vào nút có mã bắt đầu bằng "buy_slot_"
    @Action(/buy_slot_(.+)/)
    async onBuySlot(@Ctx() ctx: Context) {
        // Ẩn hiệu ứng loading trên nút bấm
        await ctx.answerCbQuery();

        // Lấy thông tin user và slot họ chọn
        const chatId = ctx.chat?.id;
        // match[1] sẽ lấy ra phần chữ sau buy_slot_ (vd: '1' hoặc '2')
        const slotCount = (ctx as any).match[1];

        // Tính tiền
        const price = slotCount === '1' ? 40000 : 80000;

        // TẠO MÃ ĐƠN HÀNG NGẪU NHIÊN CÓ ĐỘ DÀI TỪ 6 ĐẾN 13 CHỮ SỐ
        const length = Math.floor(Math.random() * (13 - 6 + 1)) + 6;
        const orderId = Math.floor(Math.pow(10, length - 1) + Math.random() * 9 * Math.pow(10, length - 1));
        const transferContent = `YTB${orderId}`;

        // -------------------------------------------------------------------
        // QUAN TRỌNG: BẠN PHẢI LƯU ĐƠN HÀNG NÀY VÀO DATABASE Ở ĐÂY
        // Ví dụ: await prisma.order.create({ data: { orderId, chatId, amount: price, status: 'pending' } })
        // -------------------------------------------------------------------

        // TẠO ẢNH QR CODE TỰ ĐỘNG BẰNG SEPAY QR (Miễn phí, không cần API Key)
        const accountNumber = '0868985340'; // Số tài khoản của bạn

        const qrUrl = `https://qr.sepay.vn/img?bank=VPBank&acc=${accountNumber}&template=compact&amount=${price}&des=${encodeURIComponent(transferContent)}`;

        // Gửi ảnh QR cho user
        await ctx.replyWithPhoto(
            { url: qrUrl },
            {
                caption: `📝 **THÔNG TIN THANH TOÁN**\n\n` +
                    `📦 Gói: *Mua ${slotCount} Slot*\n` +
                    `💰 Số tiền: *${price.toLocaleString('vi-VN')} đ*\n` +
                    `📝 Nội dung CK: \`${transferContent}\`\n\n` +
                    `👉 _Hệ thống sẽ tự động kích hoạt sau khi nhận được thanh toán (Thường mất 5 - 30 giây)._`,
                parse_mode: 'Markdown'
            }
        );
    }

    /**
   * Lắng nghe mọi tin nhắn văn bản (text) user gửi đến Bot
   */
    // @On('text')
    // async onTextMessage(@Ctx() ctx: Context, @Message('text') text: string) {
    //     const chatId = ctx?.chat?.id; // Lấy ID của người dùng

    //     // Sử dụng Regex để quét và bóc tách email
    //     const gmailRegex = /([a-zA-Z0-9.]+@gmail\.com)/i;
    //     const match = text.match(gmailRegex);

    //     // Nếu tìm thấy một chuỗi khớp với định dạng Gmail
    //     if (match) {
    //         // Lấy chính xác địa chỉ email, bỏ qua các chữ rườm rà xung quanh
    //         // Ví dụ text = "Email của em là: nguyen.van.a123@gmail.com anh nhé"
    //         // exactEmail sẽ chỉ lấy đúng "nguyen.van.a123@gmail.com"
    //         const exactEmail = match[1].toLowerCase();

    //         this.logger.log(`Bóc tách thành công Gmail từ ChatID ${chatId}: ${exactEmail}`);

    //         // ... (Tiếp tục gọi DB tìm đơn hàng và lưu 'exactEmail' vào DB) ...
    //     }
    // }


    /**
   * Lắng nghe lệnh /help để gửi hướng dẫn sử dụng
   */
    @Help()
    async onHelp(@Ctx() ctx: Context) {
        const helpMessage =
            `💡 <b>HƯỚNG DẪN GIA HẠN YOUTUBE FAMILY TỰ ĐỘNG</b> 💡\n\n` +
            `Quá trình gia hạn diễn ra hoàn toàn tự động 24/7 chỉ với 4 bước vô cùng đơn giản:\n\n` +
            `• <b>Bước 1:</b> Gõ lệnh /start để gọi Menu hệ thống.\n` +
            `• <b>Bước 2:</b> Bấm nút chọn Gói dịch vụ bạn muốn mua hoặc gia hạn (Ví dụ: 1 Slot hoặc 2 Slot).\n` +
            `• <b>Bước 3:</b> Hệ thống sẽ trả về một ảnh Mã QR. Bạn mở App Ngân hàng, chọn "Quét QR" và tiến hành thanh toán.\n` +
            `• <b>Bước 4:</b> Sau khi chuyển khoản từ 5 - 30 giây, Bot sẽ tự động gửi tin nhắn xác nhận "THANH TOÁN THÀNH CÔNG".\n\n` +
            `⚠️ <b>LƯU Ý QUAN TRỌNG:</b>\n` +
            `• Tuyệt đối <b>KHÔNG</b> thay đổi "Nội dung chuyển khoản" (Ví dụ: <code>YTB304633519</code>) do app ngân hàng tự điền để hệ thống nhận diện đúng đơn hàng của bạn.\n` +
            `• Nếu sau 5 phút vẫn chưa nhận được thông báo, hoặc bạn lỡ chuyển sai số tiền/nội dung, đừng lo lắng!\n\n` +
            `📞 <b>Cần hỗ trợ thủ công?</b>\n` +
            `Vui lòng nhắn tin trực tiếp cho Admin tại đây: @TUONGMAC2000`;

        await ctx.reply(helpMessage, {
            parse_mode: 'HTML',
            link_preview_options: {
                is_disabled: true
            }
        });
    }

    /**
     * Lắng nghe lệnh /info để gửi thông tin mô tả dự án và gói dịch vụ
     */
    @Command('info')
    async onInfo(@Ctx() ctx: Context) {
        const infoMessage =
            `ℹ️ <b>THÔNG TIN DỊCH VỤ YOUTUBE PREMIUM FAMILY</b> ℹ️\n\n` +
            `Hệ thống cung cấp giải pháp nâng cấp & gia hạn tài khoản YouTube của bạn lên gói Premium thông qua hình thức nhóm gia đình (Family Group) tự động 100%:\n\n` +
            `💎 <b>Quyền lợi gói Premium:</b>\n` +
            `• Xem toàn bộ video không có quảng cáo.\n` +
            `• Hỗ trợ phát nhạc trong nền hoặc tắt màn hình trên điện thoại.\n` +
            `• Tải video xuống thiết bị để xem ngoại tuyến.\n` +
            `• Đi kèm dịch vụ âm nhạc chất lượng cao YouTube Music Premium miễn phí.\n\n` +
            `💵 <b>Gói cước gia hạn:</b>\n` +
            `• Gói 1 Slot: <b>40.000đ / tháng</b>\n` +
            `• Gói 2 Slot: <b>80.000đ / tháng</b>\n\n` +
            `⚡️ <b>Ưu điểm hệ thống:</b>\n` +
            `• Nhận diện giao dịch và kích hoạt tự động qua cổng ngân hàng SePay chỉ từ 5 - 30 giây.\n` +
            `• Tự động gửi thông báo nhắc đóng phí kỳ tiếp theo trước 3 ngày.\n\n` +
            `💬 Gõ lệnh /start để bắt đầu đăng ký mua hoặc gia hạn slot của bạn!`;

        await ctx.reply(infoMessage, {
            parse_mode: 'HTML',
            link_preview_options: {
                is_disabled: true
            }
        });
    }
}